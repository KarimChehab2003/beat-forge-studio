class AudioEngine {
    private ctx: AudioContext | null = null;
    private gainNode: GainNode | null = null; // Holds volume controls
    private currentBuffer: AudioBuffer | null = null; // Holds the raw audio data
    private sourceNode: AudioBufferSourceNode | null = null; // player needle that feeds raw buffer data into gain node 

    public init() {
        if (!this.ctx) {
            // Create audioContext (handle cross-browser compatibility)
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            this.ctx = new AudioCtx();

            // Create and connect GainNode to the device speakers
            this.gainNode = this.ctx.createGain();
            this.gainNode.connect(this.ctx.destination);
        }

        // Ensure context is running if it was suspended by auto-play
        if (this.ctx.state === "suspended") this.ctx.resume()
    }

    public setVolume(val: number) {
        if (this.gainNode) this.gainNode.gain.value = val;
    }

    public async loadTrack(url: string) {
        // Fetch the track
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Error loading track: ${response.status} ${response.statusText}`);

        console.log("response received from downloading:", response)

        // Convert response to arrayBuffer to decode audio data
        const arrayBuffer = await response.arrayBuffer();
        const decodedAudioData = await this.ctx?.decodeAudioData(arrayBuffer);

        if (!decodedAudioData) throw new Error("Error loading track: Could not decode audio data")

        // Set decoded audio data to current buffer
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

}

export const audioEngine = new AudioEngine();