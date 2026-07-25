
export type PatternGrid = Record<string, boolean[]>;
export type TrackVolumeMap = Record<string, number>;
export type TrackStateMap = Record<string, boolean>;

export type UseSequencerStoreType = {
    bpm: number;
    isPlaying: boolean;
    currentStep: number;
    grid: PatternGrid;
    trackVolumes: TrackVolumeMap;
    mutedTracks: TrackStateMap;
    soloedTracks: TrackStateMap;

    toggleStep: (track: string, stepIndex: number) => void;
    setBpm: (bpm: number) => void;
    togglePlay: () => void;
    setCurrentStep: (step: number) => void;
    setTrackVolume: (track: string, volume: number) => void;
    toggleMute: (track: string) => void;
    toggleSolo: (track: string) => void;
    clearGrid: () => void;
    loadPreset: (presetName: string) => void;
    addNewTrack: (trackName: string) => void;
};