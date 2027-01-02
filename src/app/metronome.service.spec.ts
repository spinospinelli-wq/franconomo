import { MetronomeService } from './metronome.service';

vi.mock('@angular/core', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@angular/core')>();
  return {
    ...actual,
    effect: (fn: () => void) => {
      fn();
      return { destroy: () => {} };
    },
  };
});

class MockAudioContext {
  state = 'running';
  currentTime = 0;
  resume = vi.fn();
  createOscillator = vi.fn(() => ({
    connect: vi.fn(),
    frequency: { setValueAtTime: vi.fn() },
    start: vi.fn(),
    stop: vi.fn(),
  }));
  createGain = vi.fn(() => ({
    connect: vi.fn(),
    gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
  }));
  destination = {};
}

Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: MockAudioContext,
});

describe('MetronomeService', () => {
  let service: MetronomeService;

  beforeEach(() => {
    localStorage.clear();
    service = new MetronomeService();
  });

  afterEach(() => {
    service.stop();
  });

  describe('setBpm', () => {
    it('sets BPM within valid range', () => {
      service.setBpm(120);
      expect(service.bpm()).toBe(120);
    });

    it('clamps BPM to minimum 40', () => {
      service.setBpm(10);
      expect(service.bpm()).toBe(40);
    });

    it('clamps BPM to maximum 240', () => {
      service.setBpm(300);
      expect(service.bpm()).toBe(240);
    });

    it('rounds non-integer BPM values', () => {
      service.setBpm(120.7);
      expect(service.bpm()).toBe(121);
    });
  });

  describe('adjustBpm', () => {
    it('increments BPM by delta', () => {
      service.setBpm(100);
      service.adjustBpm(10);
      expect(service.bpm()).toBe(110);
    });

    it('decrements BPM by delta', () => {
      service.setBpm(100);
      service.adjustBpm(-10);
      expect(service.bpm()).toBe(90);
    });

    it('clamps when adjusting beyond range', () => {
      service.setBpm(240);
      service.adjustBpm(10);
      expect(service.bpm()).toBe(240);

      service.setBpm(40);
      service.adjustBpm(-10);
      expect(service.bpm()).toBe(40);
    });
  });

  describe('setTimeSignature', () => {
    it('sets time signature to 3', () => {
      service.setTimeSignature(3);
      expect(service.timeSignature()).toBe(3);
    });

    it('sets time signature to 4', () => {
      service.setTimeSignature(4);
      expect(service.timeSignature()).toBe(4);
    });

    it('resets current beat to 1 when playing', () => {
      service.start();
      service.setTimeSignature(3);
      expect(service.currentBeat()).toBe(1);
      service.stop();
    });
  });

  describe('toggle / start / stop', () => {
    it('starts stopped metronome', () => {
      expect(service.isPlaying()).toBe(false);
      service.toggle();
      expect(service.isPlaying()).toBe(true);
    });

    it('stops playing metronome', () => {
      service.start();
      expect(service.isPlaying()).toBe(true);
      service.stop();
      expect(service.isPlaying()).toBe(false);
    });

    it('resets current beat and bar on stop', () => {
      service.start();
      service.stop();
      expect(service.currentBeat()).toBe(1);
      expect(service.currentBar()).toBe(1);
      expect(service.isAccent()).toBe(true);
    });
  });

  describe('training mode', () => {
    it('enables training mode', () => {
      service.setTraining(true);
      expect(service.trainingEnabled()).toBe(true);
      expect(service.mode()).toBe('training');
    });

    it('disables training mode', () => {
      service.setTraining(true);
      service.setTraining(false);
      expect(service.trainingEnabled()).toBe(false);
      expect(service.mode()).toBe('normal');
    });

    it('sets training silent bars', () => {
      service.setTrainingSilentBars(6);
      expect(service.trainingSilentBars()).toBe(6);
    });

    it('sets training normal bars', () => {
      service.setTrainingNormalBars(8);
      expect(service.trainingNormalBars()).toBe(8);
    });

    it('clamps training bars to minimum 1', () => {
      service.setTrainingSilentBars(0);
      expect(service.trainingSilentBars()).toBe(1);
      service.setTrainingNormalBars(-5);
      expect(service.trainingNormalBars()).toBe(1);
    });
  });

  describe('silent mode', () => {
    it('enables silent mode', () => {
      service.setSilentMode(true);
      expect(service.silentEnabled()).toBe(true);
      expect(service.mode()).toBe('silent');
    });

    it('disables silent mode', () => {
      service.setSilentMode(true);
      service.setSilentMode(false);
      expect(service.silentEnabled()).toBe(false);
      expect(service.mode()).toBe('normal');
    });

    it('sets silent on bars', () => {
      service.setSilentOnBars(3);
      expect(service.silentOnBars()).toBe(3);
    });

    it('sets silent off bars', () => {
      service.setSilentOffBars(4);
      expect(service.silentOffBars()).toBe(4);
    });

    it('clamps silent bars to minimum 1', () => {
      service.setSilentOnBars(0);
      expect(service.silentOnBars()).toBe(1);
      service.setSilentOffBars(0);
      expect(service.silentOffBars()).toBe(1);
    });
  });

  describe('randomInt', () => {
    it('returns value within range', () => {
      const svc: any = service;
      for (let i = 0; i < 100; i++) {
        const val = svc.randomInt(3, 7);
        expect(val).toBeGreaterThanOrEqual(3);
        expect(val).toBeLessThanOrEqual(7);
      }
    });

    it('returns min when min equals max', () => {
      const svc: any = service;
      expect(svc.randomInt(5, 5)).toBe(5);
    });
  });

  describe('subdivision', () => {
    it('defaults to quarter notes', () => {
      expect(service.subdivision()).toBe('quarter');
    });

    it('cycles quarter -> eighths -> triplet -> quarter', () => {
      expect(service.subdivision()).toBe('quarter');
      service.cycleSubdivision();
      expect(service.subdivision()).toBe('eighths');
      service.cycleSubdivision();
      expect(service.subdivision()).toBe('triplet');
      service.cycleSubdivision();
      expect(service.subdivision()).toBe('quarter');
    });

    it('adds an off-beat click for eighths subdivision', () => {
      service.cycleSubdivision();
      service.start();
      const oscillators = (service as any).audioCtx.createOscillator.mock.calls.length;
      expect(oscillators).toBeGreaterThan(1);
      service.stop();
    });

    it('adds an off-beat click for triplet subdivision', () => {
      service.cycleSubdivision();
      service.cycleSubdivision();
      service.start();
      const oscillators = (service as any).audioCtx.createOscillator.mock.calls.length;
      expect(oscillators).toBeGreaterThan(1);
      service.stop();
    });

    it('schedules off-beats in seconds, not milliseconds', () => {
      service.setBpm(120); // beatInterval = 500ms
      service.cycleSubdivision(); // eighths -> offbeat at 250ms
      service.start();
      const oscillators = (service as any).audioCtx.createOscillator.mock.results;
      const secondStart = oscillators[1].value.start.mock.calls[0][0];
      expect(secondStart).toBeGreaterThan(0);
      expect(secondStart).toBeLessThan(1);
      service.stop();
    });
  });

  describe('current beat progression', () => {
    it('starts on accented beat 1', () => {
      service.start();
      expect(service.currentBeat()).toBe(1);
      service.stop();
    });

    it('regression: first beat on start is accented beat 1 not beat 2', () => {
      service.start();
      expect(service.currentBeat()).toBe(1);
      expect(service.isAccent()).toBe(true);
      service.stop();
    });
  });
});
