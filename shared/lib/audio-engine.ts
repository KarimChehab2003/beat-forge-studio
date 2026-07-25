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

    public get currentTime(): number {
        return this.ctx ? this.ctx.currentTime : 0;
    }

    public get getAnalyser(): AnalyserNode | null {
        return this.analyser ? this.analyser : null
    }
}

export const audioEngine = new AudioEngine();