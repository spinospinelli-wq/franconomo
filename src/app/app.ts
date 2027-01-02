import { Component, inject, signal, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MetronomeService } from './metronome.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements AfterViewInit {
  readonly metro = inject(MetronomeService);

  readonly bpmInput = signal('');
  readonly silentOnInput = signal('');
  readonly silentOffInput = signal('');
  readonly trainingSilentInput = signal('');
  readonly trainingNormalInput = signal('');

  flashAccent = signal(false);
  flashNormal = signal(false);

  @ViewChild('bpmInput') bpmInputEl!: ElementRef<HTMLInputElement>;

  constructor() {
    this.metro.setFlashHandlers(
      () => this.triggerFlash(true),
      () => this.triggerFlash(false),
    );
  }

  ngAfterViewInit(): void {
    this.bpmInputEl.nativeElement.focus();
  }

  bpmInputFocus(): void {
    this.bpmInputEl.nativeElement.focus();
    this.bpmInputEl.nativeElement.select();
  }

  private triggerFlash(accent: boolean): void {
    if (accent) {
      this.flashAccent.set(true);
      setTimeout(() => this.flashAccent.set(false), 120);
    } else {
      this.flashNormal.set(true);
      setTimeout(() => this.flashNormal.set(false), 80);
    }
  }

  pieSlices() {
    const n = this.metro.timeSignature();
    const colors = this.metro.timeSignature() === 3
      ? ['red', '#5274c5', '#dc6a44']
      : ['red', '#5274c5', '#dc6a44', '#1d6f34'];
    const cur = this.metro.currentBeat();
    const r = 40;
    const cx = 50;
    const cy = 50;
    const start0 = 0;
    const slices: { path: string; color: string; active: boolean }[] = [];
    for (let i = 0; i < n; i++) {
      const a0 = (start0 + (i * 360) / n) * Math.PI / 180;
      const a1 = (start0 + ((i + 1) * 360) / n) * Math.PI / 180;
      const x0 = cx + r * Math.sin(a0);
      const y0 = cy - r * Math.cos(a0);
      const x1 = cx + r * Math.sin(a1);
      const y1 = cy - r * Math.cos(a1);
      const large = 360 / n > 180 ? 1 : 0;
      const path = `M ${cx} ${cy} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
      slices.push({ path, color: colors[i], active: i + 1 === cur });
    }
    return slices;
  }

  onBpmInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);
    if (Number.isFinite(value)) this.metro.setBpm(value);
    this.bpmInput.set(input.value);
  }

  onSilentOnInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);
    if (Number.isFinite(value)) this.metro.setSilentOnBars(value);
    this.silentOnInput.set(input.value);
  }

  onSilentOffInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);
    if (Number.isFinite(value)) this.metro.setSilentOffBars(value);
    this.silentOffInput.set(input.value);
  }

  onTrainingSilentInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);
    if (Number.isFinite(value)) this.metro.setTrainingSilentBars(value);
    this.trainingSilentInput.set(input.value);
  }

  onTrainingNormalInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);
    if (Number.isFinite(value)) this.metro.setTrainingNormalBars(value);
    this.trainingNormalInput.set(input.value);
  }
}
