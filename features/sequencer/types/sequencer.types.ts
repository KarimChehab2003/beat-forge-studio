export type DrumTrack = 'kick' | 'snare' | 'hihat';

export type PatternGrid = Record<DrumTrack, boolean[]>;
export type TrackVolumeMap = Record<DrumTrack, number>;
export type TrackStateMap = Record<DrumTrack, boolean>;

export type UseSequencerStoreType = {
    bpm: number;
    isPlaying: boolean;
    currentStep: number;
    grid: PatternGrid;
    trackVolumes: TrackVolumeMap;
    mutedTracks: TrackStateMap;
    soloedTracks: TrackStateMap;

    toggleStep: (track: DrumTrack, stepIndex: number) => void;
    setBpm: (bpm: number) => void;
    togglePlay: () => void;
    setCurrentStep: (step: number) => void;
    setTrackVolume: (track: DrumTrack, volume: number) => void;
    toggleMute: (track: DrumTrack) => void;
    toggleSolo: (track: DrumTrack) => void;
    clearGrid: () => void;
    loadPreset: (presetName: string) => void;
};