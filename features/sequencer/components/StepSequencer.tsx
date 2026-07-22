'use client';

import { useEffect } from 'react';
import { audioEngine } from '@/shared/lib/audio-engine';
import { useSequencerStore } from '../store/useSequencerStore';
import { sequencerScheduler } from '../lib/sequencer-scheduler';

const TRACKS = ['kick', 'snare', 'hihat'] as const;

export function StepSequencer() {
    const { grid, isPlaying, currentStep, bpm, toggleStep, togglePlay, setBpm } = useSequencerStore();

    // Preload drum samples
    useEffect(() => {
        audioEngine.loadDrumSample('kick', '/kick.wav');
        audioEngine.loadDrumSample('snare', '/snare.wav');
        audioEngine.loadDrumSample('hihat', '/hihat.wav');
    }, []);

    // Control scheduler loop
    useEffect(() => {
        if (isPlaying) {
            sequencerScheduler.start();
        } else {
            sequencerScheduler.stop();
        }
    }, [isPlaying]);

    return (
        <div className="p-6 bg-slate-900 text-white rounded-xl max-w-4xl space-y-6">
            {/* Header Controls */}
            <div className="flex items-center justify-between">
                <button
                    onClick={togglePlay}
                    className={`px-6 py-2 font-bold rounded-lg transition ${isPlaying ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'
                        }`}
                >
                    {isPlaying ? 'Pause' : 'Play'}
                </button>

                <div className="flex items-center space-x-3">
                    <label className="text-sm text-slate-400">BPM: {bpm}</label>
                    <input
                        type="range"
                        min="60"
                        max="180"
                        value={bpm}
                        onChange={(e) => setBpm(Number(e.target.value))}
                        className="accent-emerald-500 cursor-pointer"
                    />
                </div>
            </div>

            {/* Grid Matrix */}
            <div className="space-y-3">
                {TRACKS.map((track) => (
                    <div key={track} className="flex items-center space-x-3">
                        <span className="w-16 capitalize text-sm font-semibold text-slate-400">{track}</span>
                        <div className="grid grid-cols-8 gap-2 flex-1">
                            {grid[track].map((active, stepIndex) => {
                                const isCurrent = currentStep === stepIndex && isPlaying;
                                return (
                                    <button
                                        key={stepIndex}
                                        onClick={() => toggleStep(track, stepIndex)}
                                        className={`h-12 rounded-md transition-all ${active ? 'bg-indigo-500 hover:bg-indigo-400' : 'bg-slate-800 hover:bg-slate-700'
                                            } ${isCurrent ? 'ring-2 ring-emerald-400 scale-105' : ''}`}
                                    />
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}