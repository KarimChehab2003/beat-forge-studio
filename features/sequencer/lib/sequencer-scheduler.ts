import { audioEngine } from "@/shared/lib/audio-engine";
import { useSequencerStore } from "../store/useSequencerStore";

class SequencerScheduler {
    private timerId: number | null = null;
    private nextNoteTime: number = 0; // Timestamp in seconds of the next 16th note
    private currentStep: number = 0; // tracks 0 to 7

    // Lookahead settings 
    private readonly lookahead: number = 25; // How often timer runs (ms)
    private readonly scheduleAheadTime: number = 0.1; // How far ahead to schedule (s)

    public start() {
        if (this.timerId !== null) return;

        // Sync cyrrent step and initial time with hardware clock
        this.currentStep = 0;
        this.nextNoteTime = audioEngine.currentTime;

        // Start polling loop
        this.timerId = window.setInterval(() => this.scheduler(), this.lookahead);
    }

    public stop() {
        if (this.timerId !== null) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    private scheduler() {
        // While there are notes that fall within lookahead window
        while (this.nextNoteTime < audioEngine.currentTime + this.scheduleAheadTime) {
            this.scheduleNote(this.currentStep, this.nextNoteTime);
            this.advanceNote();
        }
    }

    private scheduleNote(step: number, time: number) {
        const { grid } = useSequencerStore.getState();

        // Trigger sounds scheduled for this step
        if (grid.kick[step]) audioEngine.playDrum("kick", time);
        if (grid.snare[step]) audioEngine.playDrum("snare", time);
        if (grid.hihat[step]) audioEngine.playDrum("hihat", time);

        // Sync current step highlight
        useSequencerStore.getState().setCurrentStep(step);
    }

    private advanceNote() {
        const { bpm } = useSequencerStore.getState();

        // Calculate duration of 16th note based on BPM
        // 60/BPM = length of 1 beat (quarter note)
        // Divided by 4 = length of 16th note
        const secondsPer16thNote = (60 / bpm) / 4;

        this.nextNoteTime += secondsPer16thNote;
        this.currentStep = (this.currentStep + 1) % 8;
    }
}

export const sequencerScheduler = new SequencerScheduler();