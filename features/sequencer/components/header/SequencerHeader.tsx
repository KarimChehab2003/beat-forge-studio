import { audioEngine } from '@/shared/lib/audio-engine';

import { useEffect, useState } from 'react'
import { useSequencerStore } from '../../store/useSequencerStore';

import { CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Oscilloscope from './Oscilloscope';

import { Download, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';

import { PRESETS } from '../../constants/sequencer.constants';

const SequencerHeader = () => {
    const { grid, trackVolumes, mutedTracks, soloedTracks, isPlaying, bpm, togglePlay, loadPreset, clearGrid, setBpm } = useSequencerStore()

    const [selectedPreset, setSelectedPreset] = useState<string>('');
    const [localBpm, setLocalBpm] = useState<string>(bpm.toString());
    const [isExporting, setIsExporting] = useState<boolean>(false);

    const handlePresetChange = (value: string | null) => {
        if (value) {
            setSelectedPreset(value);
            loadPreset(value);
        }
    };

    const handleBpmCommit = () => {
        let val = parseInt(localBpm, 10);
        if (isNaN(val)) val = 120;

        // Clamp between 60 and 180
        const clamped = Math.min(180, Math.max(60, val));

        setBpm(clamped);
        setLocalBpm(clamped.toString());
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await audioEngine.exportToWav(grid, trackVolumes, mutedTracks, soloedTracks, bpm);
        } catch (error) {
            console.error("Failed to export audio:", error);
        } finally {
            setIsExporting(false);
        }
    }

    useEffect(() => {
        setLocalBpm(bpm.toString());
    }, [bpm]);

    return (
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 p-4 bg-muted/40 border-b border-border space-y-0">
            {/* Left side: Presets & Utility */}
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
                    <Select value={selectedPreset} onValueChange={handlePresetChange}>
                        <SelectTrigger className="w-40 h-9 text-xs font-semibold uppercase tracking-wider bg-background">

                            <SelectValue placeholder="Select preset" />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.keys(PRESETS).map((presetName) => (
                                <SelectItem key={presetName} value={presetName} className="text-xs uppercase">
                                    {presetName}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={clearGrid}
                    className="h-9 gap-1.5 text-xs font-semibold uppercase tracking-wider text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Clear
                </Button>
            </div>

            {/* Right side: Playback & BPM */}
            <div className="flex items-center gap-6">
                <div className="flex items-center justify-center rounded-md border border-border bg-background py-1.5 shadow-sm h-9">
                    <Oscilloscope />
                </div>

                <div className="flex items-center gap-3 bg-background border border-border px-3 py-1.5 rounded-md shadow-sm">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">BPM</span>
                    <Input
                        type="number"
                        min={60}
                        max={180}
                        value={localBpm}
                        onChange={(e) => setLocalBpm(e.target.value)}
                        onBlur={handleBpmCommit}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleBpmCommit();
                                (e.target as HTMLInputElement).blur();
                            }
                        }}
                        onFocus={(e) => e.target.select()}
                        onWheel={(e) => {
                            e.preventDefault();
                            const delta = e.deltaY < 0 ? 1 : -1;
                            const newBpm = Math.min(180, Math.max(60, bpm + delta));
                            setBpm(newBpm);
                        }}

                        className="w-14 h-6 px-1 text-center font-mono text-xs font-bold bg-secondary text-secondary-foreground border-none hover:bg-secondary/80 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none cursor-ns-resize"
                    />

                </div>

                <Button
                    size="default"
                    variant={isPlaying ? 'destructive' : 'default'}
                    onClick={togglePlay}
                    className="gap-2 px-6 font-bold text-xs uppercase tracking-wider shadow-sm"
                >
                    {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                    {isPlaying ? 'Pause' : 'Play'}
                </Button>

                <Button
                    variant="outline"
                    disabled={isExporting}
                    onClick={handleExport}
                    className="gap-2 px-4 font-bold text-xs uppercase tracking-wider shadow-sm"
                >
                    <Download className='w-4 h-4' />
                    {isExporting ? "Exporting..." : "Export WAV"}
                </Button>
            </div>
        </CardHeader>
    )
}

export default SequencerHeader