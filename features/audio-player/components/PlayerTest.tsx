"use client";
import React from 'react'
import { usePlayerStore } from '../store/usePlayerStore';

const PlayerTest = () => {

    const isPlaying = usePlayerStore((s) => s.isPlaying);
    const volume = usePlayerStore((s) => s.volume);

    const initEngine = usePlayerStore((s) => s.initEngine);
    const loadAndPlay = usePlayerStore((s) => s.loadAndPlay);
    const togglePlay = usePlayerStore((s) => s.togglePlay);
    const setVolume = usePlayerStore((s) => s.setVolume);

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value)
        setVolume(val)
    }

    return (
        <div className='min-h-dvh w-full flex flex-col gap-6 items-center justify-center'>
            <button
                type="button"
                className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 transition"
                onClick={initEngine}
            >
                Initialize Audio
            </button>
            <button
                type="button"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 transition"
                onClick={() => loadAndPlay('/sample.mp3')}
            >
                Play Sample Track
            </button>
            <button
                type="button"
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition"
                onClick={togglePlay}
            >
                {isPlaying ? 'Pause' : 'Play'}
            </button>
            <div className="flex items-center gap-2">
                <label htmlFor="volume">Volume</label>
                <input
                    id="volume"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={handleVolumeChange}
                />
                <span className="font-mono w-12 text-center">{Math.round(volume * 100)}%</span>
            </div>
        </div>
    )
}

export default PlayerTest