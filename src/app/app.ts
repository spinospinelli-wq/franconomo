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
