import { PatternGrid } from "../types/sequencer.types";

const EMPTY = [false, false, false, false, false, false, false, false];

export const PRESETS: Record<string, PatternGrid> = {
    "Disco": {
        kick: [true, false, true, false, true, false, true, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [false, true, false, true, false, true, false, true],
        ride: [...EMPTY]
    },

    "House": {
        kick: [true, false, true, false, true, false, true, false],
        snare: [false, false, false, false, true, false, false, false],
        hihat: [false, false, true, false, false, false, true, false],
        ride: [...EMPTY]
    },

    "Big Room": {
        kick: [true, false, true, false, true, false, true, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, true, true, true, true, true, true, true],
        ride: [true, false, false, false, true, false, false, false]
    },

    "Techno Pulse": {
        kick: [true, false, true, false, true, false, true, false],
        snare: [...EMPTY],
        hihat: [false, true, false, true, false, true, false, true],
        ride: [true, false, false, false, true, false, false, false]
    },

    "Halftime": {
        kick: [true, false, false, false, false, false, false, false],
        snare: [false, false, false, false, false, false, true, false],
        hihat: [true, false, true, false, true, false, true, false],
        ride: [...EMPTY]
    },

    "Ballad": {
        kick: [true, false, false, false, false, false, true, false],
        snare: [false, false, false, false, true, false, false, false],
        hihat: [true, false, false, false, true, false, false, false],
        ride: [...EMPTY]
    },

    "Dub": {
        kick: [true, false, false, false, false, false, true, false],
        snare: [false, false, false, false, true, false, false, false],
        hihat: [false, false, true, false, false, false, true, false],
        ride: [false, true, false, true, false, true, false, true]
    },

    "Latin Groove": {
        kick: [true, false, false, true, false, true, false, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, true, true, true, true, true, true, true],
        ride: [false, false, false, false, false, false, true, false]
    },

    "Reggaeton": {
        kick: [true, false, false, true, false, true, true, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, true, true, true, true, true, true, true],
        ride: [...EMPTY]
    },

    "Afrobeat": {
        kick: [true, false, false, true, false, true, false, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, false, true, true, false, true, true, false],
        ride: [false, true, false, false, true, false, false, true]
    },

    "Funk Pocket": {
        kick: [true, false, true, true, false, false, true, false],
        snare: [false, false, true, false, false, true, true, false],
        hihat: [true, true, true, true, true, true, true, true],
        ride: [...EMPTY]
    },

    "Swing": {
        kick: [true, false, false, true, false, false, true, false],
        snare: [false, false, true, false, false, false, true, false],
        hihat: [true, false, true, false, true, false, true, false],
        ride: [false, false, false, false, false, true, false, false]
    },

    "Trap Hats": {
        kick: [true, false, false, false, true, false, false, true],
        snare: [false, false, false, false, true, false, false, false],
        hihat: [true, true, false, true, true, true, false, true],
        ride: [...EMPTY]
    },

    "Gospel": {
        kick: [true, false, true, false, true, false, true, true],
        snare: [false, true, false, true, false, true, false, false],
        hihat: [true, true, true, true, true, true, true, true],
        ride: [...EMPTY]
    },

    "Anthem": {
        kick: [true, true, false, true, false, true, true, false],
        snare: [false, false, true, false, true, false, true, false],
        hihat: [true, true, true, true, true, true, true, true],
        ride: [false, false, false, true, false, false, false, true]
    }
};