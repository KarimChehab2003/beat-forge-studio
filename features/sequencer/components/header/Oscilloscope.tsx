import { audioEngine } from '@/shared/lib/audio-engine';

import { useEffect, useRef, useState } from 'react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const Oscilloscope = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [mode, setMode] = useState<"wave" | "spectrum">("wave");

    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const ctx = canvas.getContext('2d');

        if (!ctx) return;

        // Handle Retina scaling
        const dpr = window.devicePixelRatio || 1;
        const width = rect.width || 160;
        const height = rect.height || 28;

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const dataArray = new Uint8Array(256);
        let animationFrameId: number;

        // Resolve active CSS theme colors dynamically
        const computedStyle = getComputedStyle(document.documentElement);
        const strokeColor = computedStyle.getPropertyValue('--foreground').trim() || '#000000';
        const gridColor = computedStyle.getPropertyValue('--border').trim() || '#e4e4e7';

        const render = () => {
            const analyser = audioEngine.getAnalyser;

            if (analyser) {
                if (mode === 'wave') analyser.getByteTimeDomainData(dataArray);
                else analyser.getByteFrequencyData(dataArray);
            } else dataArray.fill(mode === 'wave' ? 128 : 0);


            // 1. Wipe previous frame
            ctx.clearRect(0, 0, width, height);

            // Stroke props
            ctx.lineWidth = 0.5;
            ctx.strokeStyle = gridColor;

            // Center horizontal reference line
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.stroke();

            // 3. Draw Waveform Path
            if (mode === "wave") {
                ctx.lineWidth = 1.5;
                ctx.strokeStyle = strokeColor;

                ctx.beginPath();
                const sliceWidth = width / dataArray.length;

                dataArray.forEach((value, i) => {
                    const x = i * sliceWidth;
                    const v = value / 128.0;
                    const y = (v * height) / 2;

                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                });

                ctx.stroke();
            } else {
                ctx.fillStyle = strokeColor;

                const barCount = 32;
                const step = Math.floor((dataArray.length / 2) / barCount);
                const gap = 1.5;
                const barWidth = (width / barCount) - gap;

                for (let i = 0; i < barCount; i++) {
                    const value = dataArray[i * step];
                    const percent = value / 255;
                    const barHeight = Math.max(1, percent * height);

                    const x = i * (barWidth + gap);
                    const y = height - barHeight;

                    ctx.fillRect(x, y, barWidth, barHeight);
                }
            }
            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [mode]);

    const toggleMode = () => {
        setMode((prev) => (prev === "wave" ? "spectrum" : "wave"))
    }

    return (
        <Tooltip>
            <TooltipTrigger render={
                <canvas
                    ref={canvasRef}
                    onClick={toggleMode}
                    style={{ width: '160px', height: '28px' }}
                    className="block cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
                />
            } />
            <TooltipContent className="text-xs">Switch audio visualizer</TooltipContent>

        </Tooltip>
    );
};

export default Oscilloscope;