import { DrumTrack, PatternGrid } from '../types/sequencer.types';

export const TRACK_NAMES: DrumTrack[] = ['kick', 'snare', 'hihat'];

export const PRESETS: Record<string, PatternGrid> = {
    "Four on the Floor": {
        kick: [true, false, false, false, true, false, false, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, true, true, true, true, true, true, true],
    },
    "Basic Rock": {
        kick: [true, false, false, false, false, false, true, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, false, true, false, true, false, true, false],
    },
    "Hip Hop / Trap": {
        kick: [true, false, false, true, false, false, true, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, true, true, true, true, true, false, true],
    },
    "Offbeat Reggae": {
        kick: [true, false, false, false, false, false, false, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [false, true, false, true, false, true, false, true],
    },
};