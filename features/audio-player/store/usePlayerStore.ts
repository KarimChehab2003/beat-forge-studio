import { audioEngine } from "@/shared/lib/audio-engine";
import { create } from "zustand";

type usePlayerStoreType = {
    isPlaying: boolean;
    volume: number;
    currentTrackUrl: string | null;
    isLoading: boolean;

    initEngine: () => void;
    loadAndPlay: (url: string) => Promise<void>;
    togglePlay: () => void;
    setVolume: (val: number) => void;
}

export const usePlayerStore = create<usePlayerStoreType>((set) => ({
    isPlaying: false,
    volume: 1,
    currentTrackUrl: null,
    isLoading: false,

    initEngine: async () => {
        audioEngine.init();
    },
    loadAndPlay: async (url) => {
        set({ isLoading: true });
        try {
            await audioEngine.loadTrack(url);
            audioEngine.play();
            set({ isPlaying: true, currentTrackUrl: url });
        } catch (error) {
            console.error("Failed to load track:", error);
            set({ isPlaying: false });
        } finally {
            set({ isLoading: false })
        }

    },
    togglePlay: () => {
        set((state) => {
            const { isPlaying } = state;

            if (isPlaying) {
                audioEngine.pause();
                return { isPlaying: false };
            } else {
                audioEngine.play();
                return { isPlaying: true };
            }
        })
    },
    setVolume: (val) => {
        audioEngine.setVolume(val);
        set({ volume: val })
    }
}))
