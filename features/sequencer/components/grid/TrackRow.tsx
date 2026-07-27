import gsap from 'gsap';

import { useSequencerStore } from '../../store/useSequencerStore';
import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';

import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import { Volume2 } from 'lucide-react';

interface TrackRowProps {
    track: string;
    index: number;
}

const TrackRow = ({ track, index }: TrackRowProps) => {
    const { grid, mutedTracks, soloedTracks, trackVolumes, currentStep, isPlaying, toggleMute, toggleSolo, setTrackVolume, toggleStep } = useSequencerStore();
    const [isAnimated, setIsAnimated] = useState<boolean>(false);
    const rowRef = useRef<HTMLDivElement>(null);

    const isMuted = mutedTracks[track];
    const isSoloed = soloedTracks[track];

    useGSAP(() => {
        const delay = index < 4 ? 0.2 + index * 0.05 : 0;

        gsap.fromTo(
            rowRef.current,
            { x: -8, autoAlpha: 0 },
            {
                x: 0,
                autoAlpha: 1,
                duration: 0.6,
                delay,
                ease: 'power3.out',
                onComplete: () => {
                    gsap.set(rowRef.current, { clearProps: "opacity,visibility" })
                    setIsAnimated(true);
                }
            }
        );
    }, { scope: rowRef })

    return (
        <div
            ref={rowRef}
            className={`track-item flex items-center gap-4 p-3 rounded-xl border ${isAnimated ? 'transition-all' : ''
                } ${isMuted
                    ? 'border-border/40 bg-muted/20 opacity-60'
                    : 'border-border bg-card hover:border-border/80'
                }`}
        >
            {/* Track Mixer Strip (Left Column) */}
            <div className="flex items-center gap-3 w-72 shrink-0 border-r border-border/60 pr-4">
                <span className="w-16 text-xs font-bold uppercase tracking-wider text-foreground/90 truncate">
                    {track}
                </span>

                {/* Mute & Solo Buttons */}
                <div className="flex items-center gap-1">
                    <Tooltip>
                        <TooltipTrigger render={
                            <Button
                                size="icon"
                                variant={isMuted ? 'default' : 'outline'}
                                onClick={() => toggleMute(track)}
                                className={`w-7 h-7 text-xs font-bold transition-colors ${isMuted
                                    ? 'bg-mute-active text-mute-active-fg border-mute-active-fg hover:bg-mute-active'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                M
                            </Button>
                        } />
                        <TooltipContent className="text-xs">Mute track</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                        <TooltipTrigger render={
                            <Button
                                size="icon"
                                variant={isSoloed ? 'default' : 'outline'}
                                onClick={() => toggleSolo(track)}
                                className={`w-7 h-7 text-xs font-bold transition-colors ${isSoloed
                                    ? 'bg-solo-active text-solo-active-fg border-solo-active-fg hover:bg-solo-active'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                S
                            </Button>
                        } />
                        <TooltipContent className="text-xs">Solo track</TooltipContent>
                    </Tooltip>
                </div>

                {/* Volume Slider */}
                <div className="flex items-center gap-2 flex-1 pl-1">
                    <Volume2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <Slider
                        value={[trackVolumes[track]]}
                        min={0}
                        max={1}
                        step={0.05}
                        onValueChange={(val) => setTrackVolume(track, Array.isArray(val) ? val[0] : val)}
                        className="w-full cursor-pointer"
                    />
                </div>
            </div>

            {/* Step Buttons (Right Column) */}
            <div className="grid grid-cols-8 gap-2 flex-1">
                {grid[track].map((active, stepIndex) => {
                    const isCurrent = currentStep === stepIndex && isPlaying;
                    const isBeatDown = stepIndex % 4 === 0;

                    return (
                        <button
                            key={stepIndex}
                            onClick={() => toggleStep(track, stepIndex)}
                            className={`h-12 rounded-lg border transition-all duration-150 relative touch-manipulation ${active
                                ? 'bg-primary border-primary text-primary-foreground shadow-md scale-[0.98]'
                                : isBeatDown
                                    ? 'bg-muted/80 border-border/80 hover:bg-muted hover:border-primary/50'
                                    : 'bg-background border-border/40 hover:bg-muted/50 hover:border-primary/40'
                                } ${isCurrent
                                    ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-card z-10 scale-105'
                                    : ''
                                }`}
                        >
                            {/* Step indicator dot */}
                            {active && (
                                <span className="absolute inset-0 m-auto w-2 h-2 rounded-full bg-primary-foreground opacity-90" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    )
}

export default TrackRow