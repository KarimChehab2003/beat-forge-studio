import { create } from "zustand";

type DrumTrack = 'kick' | 'snare' | 'hihat';

type UseSequencerStoreType = {
    bpm: number;
    isPlaying: boolean;
    currentStep: number;
    grid: Record<DrumTrack, boolean[]>;

    toggleStep: (track: DrumTrack, stepIndex: number) => void;
    setBpm: (bpm: number) => void;
    togglePlay: () => void;
    setCurrentStep: (step: number) => void;
};

export const useSequencerStore = create<UseSequencerStoreType>((set) => ({
    bpm: 120,
    isPlaying: false,
    currentStep: 0,
    grid: {
        kick: Array(8).fill(false),
        snare: Array(8).fill(false),
        hihat: Array(8).fill(false)
    },

    toggleStep: (track: DrumTrack, stepIndex: number) => set((state) => {
        const currentTrackSteps = [...state.grid[track]];
        currentTrackSteps[stepIndex] = !currentTrackSteps[stepIndex];

        return {
            grid: {
                ...state.grid,
                [track]: currentTrackSteps
            }
        }
    }),
    setBpm: (bpm: number) => set({ bpm }),
    togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
    setCurrentStep: (step) => set({ currentStep: step })
}))