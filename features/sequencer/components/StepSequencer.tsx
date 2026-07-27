'use client';

import { audioEngine } from '@/shared/lib/audio-engine';
import { sequencerScheduler } from '../lib/sequencer-scheduler';
import gsap from 'gsap';

import { ChangeEvent, useEffect, useRef } from 'react';
import { useSequencerStore } from '../store/useSequencerStore';
import { useGSAP } from '@gsap/react';

import { Card, CardContent } from '@/components/ui/card';
import SequencerHeader from './header/SequencerHeader';
import StepMarker from './grid/StepMarker';
import TrackRow from './grid/TrackRow';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';

import { Plus } from 'lucide-react';


export function StepSequencer() {
    const {
        grid,
        isPlaying,
        addNewTrack
    } = useSequencerStore();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);

    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const prevTrackCountRef = useRef(0);

    const trackKeys = Object.keys(grid);

    const handleAddCustomSample = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const trackName = file.name
            .replace(/\.[^/.]+$/, '') // strip extension
            .toLowerCase()
            .replace(/\s+/g, '_');    // replace spaces with underscores

        try {
            await audioEngine.loadCustomSample(trackName, file);
            addNewTrack(trackName)
            toast.add({
                type: "success",
                description: "Sample loaded!"
            })
        } catch (error) {
            toast.add({
                type: "error",
                description: "Audio file could not be loaded.",
                priority: "high"
            })
        } finally {
            e.target.value = ""
        };
    }

    // Preload drum samples
    useEffect(() => {
        audioEngine.loadDrumSample('kick', '/kick.wav');
        audioEngine.loadDrumSample('snare', '/snare.wav');
        audioEngine.loadDrumSample('hihat', '/hihat.wav');
        audioEngine.loadDrumSample('ride', '/ride.wav');
    }, []);

    // Control scheduler loop
    useEffect(() => {
        if (isPlaying) {
            sequencerScheduler.start();
        } else {
            sequencerScheduler.stop();
        }
    }, [isPlaying]);

    useEffect(() => {
        if (trackKeys.length > prevTrackCountRef.current) {
            scrollContainerRef.current?.scrollTo({
                top: scrollContainerRef.current.scrollHeight,
                behavior: "smooth"
            })
        }
        prevTrackCountRef.current = trackKeys.length;
    }, [trackKeys.length])


    useGSAP(() => {
        gsap.fromTo(
            cardRef.current,
            { y: 12, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.4, ease: "power2.out" }
        );
    }, { scope: cardRef })

    return (
        <Card ref={cardRef} className="w-full max-w-5xl mx-auto shadow-2xl font-mono overflow-hidden py-0 invisible" >
            <SequencerHeader />

            {/* Sequencer Grid Area */}
            <CardContent className="p-4 sm:p-6 space-y-4 overflow-x-auto">
                <div className='min-w-190 space-y-4'>
                    <StepMarker />

                    <div
                        ref={scrollContainerRef}
                        className="max-h-105 overflow-y-auto overflow-x-visible pr-1.5 space-y-2 
                        scrollbar-thin scrollbar-thumb-muted-foreground/30 scrollbar-track-transparent">
                        {trackKeys.map((track, idx) => (
                            <TrackRow key={track} track={track} index={idx} />
                        ))}
                    </div>

                    {/* Hidden File Input */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="audio/*"
                        onChange={handleAddCustomSample}
                        className="hidden"
                    />

                    {/* Add Custom Track Button */}
                    <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-12 border-dashed border-2 hover:border-solid flex items-center justify-center gap-2 text-muted-foreground hover:text-foreground transition-all"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                            Add Custom Sample
                        </span>
                    </Button>
                </div>

            </CardContent>
        </Card>
    );
}