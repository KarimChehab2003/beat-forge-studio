import { create } from "zustand";
import { UseSequencerStoreType } from "../types/sequencer.types";
import { PRESETS } from "../constants/sequencer.constants";


export const useSequencerStore = create<UseSequencerStoreType>((set) => ({
    bpm: 120,
    isPlaying: false,
    currentStep: 0,
    grid: {
        kick: Array(8).fill(false),
        snare: Array(8).fill(false),
        hihat: Array(8).fill(false),
        ride: Array(8).fill(false)
    },
    trackVolumes: {
        kick: 1,
        snare: 1,
        hihat: 1,
        ride: 1
    },
    mutedTracks: {
        kick: false,
        snare: false,
        hihat: false,
        ride: false,
    },
    soloedTracks: {
        kick: false,
        snare: false,
        hihat: false,
        ride: false,
    },

    toggleStep: (track, stepIndex) =>
        set((state) => {
            const currentTrackSteps = [...state.grid[track]];
            currentTrackSteps[stepIndex] = !currentTrackSteps[stepIndex];

            return {
                grid: {
                    ...state.grid,
                    [track]: currentTrackSteps,
                },
            };
        }),
    setBpm: (bpm) => set({ bpm }),
    togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
    setCurrentStep: (step) => set({ currentStep: step }),
    setTrackVolume: (track, volume) =>
        set((state) => ({
            trackVolumes: {
                ...state.trackVolumes,
                [track]: volume,
            },
        })),
    toggleMute: (track) =>
        set((state) => ({
            mutedTracks: {
                ...state.mutedTracks,
                [track]: !state.mutedTracks[track],
            },
        })),
    toggleSolo: (track) =>
        set((state) => ({
            soloedTracks: {
                ...state.soloedTracks,
                [track]: !state.soloedTracks[track],
            },
        })),
    clearGrid: () =>
        set({
            grid: {
                kick: Array(8).fill(false),
                snare: Array(8).fill(false),
                hihat: Array(8).fill(false),
                ride: Array(8).fill(false)
            },
        }),
    loadPreset: (presetName) =>
        set(() => {
            const selectedPreset = PRESETS[presetName];
            if (!selectedPreset) return {};
            return { grid: selectedPreset };
        }),
    addNewTrack: (trackName) => set((state) => ({
        grid: {
            ...state.grid,
            [trackName]: Array(8).fill(false)
        },
        trackVolumes: { ...state.trackVolumes, [trackName]: 1 },
        mutedTracks: { ...state.mutedTracks, [trackName]: false },
        soloedTracks: { ...state.soloedTracks, [trackName]: false }
    }))
}));