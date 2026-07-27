class AudioEngine {
    private ctx: AudioContext | null = null;
    private gainNode: GainNode | null = null; // Holds volume controls
    private currentBuffer: AudioBuffer | null = null; // Holds the raw audio data
    private sourceNode: AudioBufferSourceNode | null = null; // player needle that feeds raw buffer data into gain node 
    private drumBuffers: Map<string, AudioBuffer> = new Map();
    private analyser: AnalyserNode | null = null;

    public init() {
        if (!this.ctx) {
            // Create audioContext (handle cross-browser compatibility)
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            this.ctx = new AudioCtx();

            this.analyser = this.ctx.createAnalyser();
            this.analyser.fftSize = 512;

            // Create and connect GainNode to the device speakers
            this.gainNode = this.ctx.createGain();
            this.gainNode.connect(this.analyser);
            this.analyser.connect(this.ctx.destination)
        }

        // Ensure context is running if it was suspended by auto-play
        if (this.ctx.state === "suspended") this.ctx.resume()
    }

    private async fetchAndDecodeAudioData(url: string) {
        // Fetch the track
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Error fetching audio: ${response.status} ${response.statusText}`);

        // Convert response to arrayBuffer to decode audio data
        const arrayBuffer = await response.arrayBuffer();
        const decodedAudioData = await this.ctx?.decodeAudioData(arrayBuffer.slice(0));

        if (!decodedAudioData) throw new Error("Error decoding audio")

        return decodedAudioData;
    }

    public setVolume(val: number) {
        if (this.gainNode) this.gainNode.gain.value = val;
    }

    public async loadTrack(url: string) {
        const decodedAudioData = await this.fetchAndDecodeAudioData(url);
        this.currentBuffer = decodedAudioData;
    }

    public play() {
        if (!this.ctx) throw new Error("Error playing track: context is not defined");

        // If already exists, stop to prevent overlapping audio
        if (this.sourceNode) {
            this.sourceNode.stop();
        }

        // Create a buffer source for the track
        this.sourceNode = this.ctx.createBufferSource();
        this.sourceNode.buffer = this.currentBuffer;

        // Connect gain node for volume
        if (!this.gainNode) throw new Error("Error playing track: GainNode is not defined");
        this.sourceNode.connect(this.gainNode);

        // Start the track
        this.sourceNode.start(0);
    }

    public pause() {
        if (this.sourceNode) {
            this.sourceNode.stop();
            this.sourceNode.disconnect();
            this.sourceNode = null;
        }
    }

    public async loadDrumSample(name: string, url: string) {
        if (!this.ctx) this.init();
        const decodedAudioData = await this.fetchAndDecodeAudioData(url);
        this.drumBuffers.set(name, decodedAudioData);
    }


    public playDrum(name: string, time?: number, volume: number = 1) {
        if (!this.ctx) this.init()
        if (!this.gainNode) throw new Error("GainNode not initialized");

        const buffer = this.drumBuffers.get(name);
        if (!buffer) {
            console.warn(`Drum sample '${name}' not loaded yet.`);
            return;
        }

        // Create sampleGain to control sample volume
        const sampleGain = this.ctx?.createGain();
        if (!sampleGain) throw new Error("Failed to create sampleGain");
        sampleGain.gain.value = volume;

        // Local source node for one-shot drum hit
        const drumSource = this.ctx!.createBufferSource();
        drumSource.buffer = buffer;
        drumSource.connect(sampleGain);

        // Connect the sample gain to master gain
        sampleGain.connect(this.gainNode);

        // Schedule playback on the Web Audio timeline
        const startTime = time ?? this.ctx!.currentTime;
        drumSource.start(startTime);
    }

    public async loadCustomSample(trackName: string, file: File) {
        if (!this.ctx) this.init();
        const arrayBuffer = await file.arrayBuffer();

        const audioBuffer = await this.ctx?.decodeAudioData(arrayBuffer);
        if (!audioBuffer) throw new Error("Error decoding custom sample");

        this.drumBuffers.set(trackName, audioBuffer)
    }

    private bufferToWav(buffer: AudioBuffer): Blob {
        const numOfChan = buffer.numberOfChannels;
        const length = buffer.length * numOfChan * 2 + 44;
        const out = new DataView(new ArrayBuffer(length));
        let channels: Float32Array[] = [];
        let sampleRate = buffer.sampleRate;
        let offset = 44;
        let pos = 0;

        const setUint16 = (data: number) => { out.setUint16(pos, data, true); pos += 2; };
        const setUint32 = (data: number) => { out.setUint32(pos, data, true); pos += 4; };

        // Header
        setUint32(0x46464952); // "RIFF"
        setUint32(length - 8);
        setUint32(0x45564157); // "WAVE"
        setUint32(0x20746d66); // "fmt "
        setUint32(16);         // PCM chunk length
        setUint16(1);          // Linear PCM
        setUint16(numOfChan);
        setUint32(sampleRate);
        setUint32(sampleRate * 2 * numOfChan);
        setUint16(numOfChan * 2);
        setUint16(16);         // 16 bits per sample
        setUint32(0x61746164); // "data"
        setUint32(length - pos - 4);

        for (let i = 0; i < numOfChan; i++) {
            channels.push(buffer.getChannelData(i));
        }

        // Interleave channels
        while (offset < length) {
            for (let i = 0; i < numOfChan; i++) {
                let sample = Math.max(-1, Math.min(1, channels[i][0]));
                sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
                out.setInt16(offset, sample, true);
                offset += 2;
            }
            channels.forEach((_, i) => {
                channels[i] = channels[i].subarray(1);
            });
        }

        return new Blob([out], { type: 'audio/wav' });
    }

    public async exportToWav(
        grid: Record<string, boolean[]>,
        trackVolumes: Record<string, number>,
        mutedTracks: Record<string, boolean>,
        soloedTracks: Record<string, boolean>,
        bpm: number,
        loopsToExport: number = 2
    ) {
        const totalSteps = 8; // Number of steps per loop
        const stepDuration = (60 / bpm) / 4; // 16th note timing
        const loopDuration = totalSteps * stepDuration;
        const totalDuration = loopDuration * loopsToExport;

        // Create offline rendering context
        const offlineCtx = new OfflineAudioContext(2, 44100 * totalDuration, 44100);

        const isAnySoloed = Object.values(soloedTracks).some(Boolean);

        // Schedule steps into offline context
        Object.entries(grid).forEach(([trackName, steps]) => {
            const isMuted = mutedTracks[trackName];
            const isSoloed = soloedTracks[trackName];

            if (isMuted || (isAnySoloed && !isSoloed)) return;

            const buffer = this.drumBuffers.get(trackName);
            if (!buffer) return;

            const volume = trackVolumes[trackName] ?? 1;

            // Loop repetition loop
            for (let loop = 0; loop < loopsToExport; loop++) {
                steps.forEach((isActive, stepIndex) => {
                    if (!isActive) return;

                    const startTime = (loop * loopDuration) + (stepIndex * stepDuration);

                    const source = offlineCtx.createBufferSource();
                    const gain = offlineCtx.createGain();

                    source.buffer = buffer;
                    gain.gain.value = volume;

                    source.connect(gain);
                    gain.connect(offlineCtx.destination);

                    source.start(startTime);
                });
            }
        });

        // Render and trigger browser download
        const renderedBuffer = await offlineCtx.startRendering();
        const wavBlob = this.bufferToWav(renderedBuffer);

        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement('a');
        a.href = url;

        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        a.download = `beat_${bpm}bpm_${year}-${month}-${day}_${hours}${minutes}.wav`;

        a.click();
        URL.revokeObjectURL(url);
    }

    public get currentTime(): number {
        return this.ctx ? this.ctx.currentTime : 0;
    }

    public get getAnalyser(): AnalyserNode | null {
        return this.analyser ? this.analyser : null
    }
}

export const audioEngine = new AudioEngine();