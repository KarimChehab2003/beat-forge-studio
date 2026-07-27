import { audioEngine } from '@/shared/lib/audio-engine';

import { useEffect, useState } from 'react'
import { useSequencerStore } from '../../store/useSequencerStore';

import { CardHeader } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Oscilloscope from './Oscilloscope';
import { Tooltip, TooltipContent, TooltipTrigger, } from '@/components/ui/tooltip';

import { Download, Pause, Play, RotateCcw } from 'lucide-react';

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


    const isGridEmpty = Object.values(grid).every(
        stepsArr => Array.isArray(stepsArr) && stepsArr.length > 0
            ? stepsArr.every(active => !active)
            : true // treat empty as "empty"
    );

    return (
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 bg-muted/40 border-b border-border space-y-0 w-full overflow-hidden">
            {/* Left side: Presets, Oscilloscope & BPM */}
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                {/* Presets */}
                <Tooltip>
                    <TooltipTrigger render={
                        <div className="flex items-center gap-1.5 flex-1 min-w-35">
                            <Select value={selectedPreset} onValueChange={handlePresetChange}>
                                <SelectTrigger className="w-full 
                          h-9 text-xs font-semibold uppercase tracking-wider bg-background">
                                    <SelectValue placeholder="Preset" />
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
                    } />
                    <TooltipContent className="text-xs">
                        Load a rhythm preset
                    </TooltipContent>

                </Tooltip>


                {/* Oscilloscope  */}
                <div className="hidden md:flex items-center justify-center rounded-md border border-border bg-background py-1.5 shadow-sm h-9">
                    <Oscilloscope />
                </div>

                {/* BPM */}
                <div className="flex items-center gap-2 bg-background border border-border px-2.5 py-1 rounded-md shadow-sm h-9">
                    <span className="text-[10px] sm:text-xs uppercase tracking-wider text-muted-foreground font-semibold">BPM</span>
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
                        className="w-12 sm:w-14 h-6 px-1 text-center font-mono text-xs font-bold bg-secondary text-secondary-foreground border-none hover:bg-secondary/80 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none cursor-ns-resize"
                    />
                </div>
            </div>

            {/* Right side: Actions */}
            <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40">
                {/* Clear */}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setSelectedPreset("")
                        clearGrid();
                    }}
                    className="h-9 gap-1.5 px-2.5 sm:px-3 text-xs font-semibold uppercase tracking-wider text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive flex-1 sm:flex-initial"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                </Button>

                {/* Play */}
                <Button
                    size="default"
                    variant={isPlaying ? 'destructive' : 'default'}
                    onClick={togglePlay}
                    className="h-9 gap-1.5 px-4 sm:px-6 font-bold text-xs uppercase tracking-wider shadow-sm flex-1 sm:flex-initial"
                >
                    {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </Button>

                {/* Export */}
                <Tooltip>
                    <TooltipTrigger render={
                        <span className="inline-block flex-1 sm:flex-initial">
                            <Button
                                variant="outline"
                                disabled={isExporting || isGridEmpty}
                                onClick={handleExport}
                                className="h-9 gap-1.5 px-3 sm:px-4 font-bold text-xs uppercase tracking-wider shadow-sm w-full"
                            >
                                <Download className="w-3.5 h-3.5" />
                                <span className="hidden xs:inline">{isExporting ? "Exporting..." : "Export"}</span>
                                <span className="xs:hidden">{isExporting ? "..." : "WAV"}</span>
                            </Button>
                        </span>
                    } />
                    <TooltipContent className="text-xs">
                        {isExporting
                            ? "Please wait for the current export to finish"
                            : isGridEmpty
                                ? "Add some steps to enable exporting"
                                : "Click to export your beat as WAV"}
                    </TooltipContent>
                </Tooltip>
            </div>
        </CardHeader>
    )
}

export default SequencerHeader