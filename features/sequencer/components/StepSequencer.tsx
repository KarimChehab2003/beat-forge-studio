'use client';

import { audioEngine } from '@/shared/lib/audio-engine';
import { sequencerScheduler } from '../lib/sequencer-scheduler';

import { useEffect } from 'react';
import { useSequencerStore } from '../store/useSequencerStore';

import { Card, CardContent } from '@/components/ui/card';
import SequencerHeader from './SequencerHeader';
import TrackRow from './TrackRow';
import StepMarker from './StepMarker';

import { TRACK_NAMES } from '../constants/sequencer.constants';


export function StepSequencer() {
    const {
        isPlaying,
    } = useSequencerStore();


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
        <Card className="w-full max-w-5xl mx-auto shadow-2xl font-mono overflow-hidden py-0" >

            <SequencerHeader />

            {/* Sequencer Grid Area */}
            <CardContent className="p-6 space-y-4">
                <StepMarker />

                {TRACK_NAMES.map((track) => (
                    <TrackRow track={track} />
                ))}
            </CardContent>
        </Card>
    );
}