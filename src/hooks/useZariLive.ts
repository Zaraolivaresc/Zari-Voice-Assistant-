import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguagePreference } from "../data/zaraData";

export type LiveSessionStatus =
  | "idle"
  | "connecting"
  | "listening"
  | "speaking"
  | "error";

export interface TranscriptEntry {
  id: string;
  speaker: "user" | "zari";
  text: string;
  isPartial?: boolean;
}

function floatTo16BitPcmBase64(float32Array: Float32Array): string {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(
      i * 2,
      clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff,
      true
    );
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64PcmToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const float32 = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

function computeRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.min(1, Math.sqrt(sum / samples.length) * 3.2);
}

export function useZariLive(languagePreference: LanguagePreference) {
  const [status, setStatus] = useState<LiveSessionStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [micAvailable, setMicAvailable] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const isMutedRef = useRef(false);
  const isConnectedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const pendingPromptRef = useRef<string | null>(null);
  const activeUserEntryIdRef = useRef<string | null>(null);
  const activeZariEntryIdRef = useRef<string | null>(null);
  const serverErrorRef = useRef<boolean>(false);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const stopOutputPlayback = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Ignore already stopped sources
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setOutputLevel(0);
  }, []);

  const cleanupResources = useCallback(() => {
    isConnectedRef.current = false;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    stopOutputPlayback();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    outputAnalyserRef.current = null;

    if (wsRef.current) {
      try {
        if (
          wsRef.current.readyState === WebSocket.OPEN ||
          wsRef.current.readyState === WebSocket.CONNECTING
        ) {
          wsRef.current.close();
        }
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }

    activeUserEntryIdRef.current = null;
    activeZariEntryIdRef.current = null;
    setInputLevel(0);
    setOutputLevel(0);
  }, [stopOutputPlayback]);

  const appendOrUpdateTranscript = useCallback(
    (speaker: "user" | "zari", chunk: string) => {
      const cleaned = chunk;
      if (!cleaned) return;

      const ref =
        speaker === "user" ? activeUserEntryIdRef : activeZariEntryIdRef;
      const otherRef =
        speaker === "user" ? activeZariEntryIdRef : activeUserEntryIdRef;

      // Finalize the other speaker's partial segment
      otherRef.current = null;

      setTranscript((prev) => {
        if (ref.current) {
          return prev.map((entry) =>
            entry.id === ref.current
              ? { ...entry, text: entry.text + cleaned }
              : entry
          );
        }
        const id = `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        ref.current = id;
        return [
          ...prev,
          {
            id,
            speaker,
            text: cleaned.trimStart(),
            isPartial: true,
          },
        ];
      });
    },
    []
  );

  const finalizeTurns = useCallback(() => {
    activeUserEntryIdRef.current = null;
    activeZariEntryIdRef.current = null;
    setTranscript((prev) =>
      prev.map((entry) =>
        entry.isPartial ? { ...entry, isPartial: false } : entry
      )
    );
  }, []);

  const startOutputMeterLoop = useCallback(() => {
    const analyser = outputAnalyserRef.current;
    if (!analyser) return;
    const data = new Float32Array(analyser.fftSize);

    const tick = () => {
      if (!outputAnalyserRef.current) return;
      outputAnalyserRef.current.getFloatTimeDomainData(data);
      const level = computeRms(data);
      setOutputLevel(level);
      if (activeSourcesRef.current.size > 0 || level > 0.015) {
        setStatus((curr) => (curr === "idle" || curr === "error" ? curr : "speaking"));
      } else if (isConnectedRef.current) {
        setStatus((curr) =>
          curr === "idle" || curr === "error" ? curr : "listening"
        );
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const playAudioChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    const analyser = outputAnalyserRef.current;
    if (!ctx || !analyser) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const floatSamples = base64PcmToFloat32(base64Audio);
    if (floatSamples.length === 0) return;

    const audioBuffer = ctx.createBuffer(1, floatSamples.length, 24000);
    audioBuffer.getChannelData(0).set(floatSamples);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(analyser);

    const now = ctx.currentTime;
    const startAt = Math.max(now, nextStartTimeRef.current);
    nextStartTimeRef.current = startAt + audioBuffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };

    source.start(startAt);
  }, []);

  const startSession = useCallback(
    async (initialTextPrompt?: string) => {
      if (wsRef.current) {
        cleanupResources();
      }

      setErrorMessage(null);
      setMicNotice(null);
      setIsMuted(false);
      isMutedRef.current = false;
      serverErrorRef.current = false;
      pendingPromptRef.current = initialTextPrompt ?? null;
      setStatus("connecting");

      // Create audio contexts on user gesture (fallback cleanly if fixed sampleRate is unsupported)
      const AudioCtx = window.AudioContext;
      let outputCtx: AudioContext;
      try {
        outputCtx = new AudioCtx({ sampleRate: 24000 });
      } catch {
        outputCtx = new AudioCtx();
      }
      outputCtxRef.current = outputCtx;

      const analyser = outputCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.connect(outputCtx.destination);
      outputAnalyserRef.current = analyser;

      if (outputCtx.state === "suspended") {
        await outputCtx.resume().catch(() => {});
      }

      // Attempt microphone capture (gracefully fallback to listen & type if unavailable)
      let micStream: MediaStream | null = null;
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          setMicAvailable(true);
        } catch {
          setMicAvailable(false);
          setMicNotice(
            "Microphone access was declined or unavailable. You can still type questions below and hear Zari speak."
          );
        }
      } else {
        setMicAvailable(false);
        setMicNotice(
          "Microphone capture is unavailable in this browser. Type below to converse with Zari by voice."
        );
      }

      if (micStream) {
        streamRef.current = micStream;
        let inputCtx: AudioContext;
        try {
          inputCtx = new AudioCtx({ sampleRate: 16000 });
        } catch {
          inputCtx = new AudioCtx();
        }
        inputCtxRef.current = inputCtx;
        if (inputCtx.state === "suspended") {
          await inputCtx.resume().catch(() => {});
        }
        const source = inputCtx.createMediaStreamSource(micStream);
        sourceNodeRef.current = source;

        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        // Keep processor alive via silent gain so mic audio doesn't echo back to speakers
        const silentGain = inputCtx.createGain();
        silentGain.gain.value = 0;

        processor.onaudioprocess = (event) => {
          if (!isConnectedRef.current || isMutedRef.current) {
            setInputLevel(0);
            return;
          }
          const ws = wsRef.current;
          if (!ws || ws.readyState !== WebSocket.OPEN) return;

          const rawInput = event.inputBuffer.getChannelData(0);
          setInputLevel(computeRms(rawInput));

          let pcmInput = rawInput;
          const actualRate = inputCtx.sampleRate;
          if (actualRate !== 16000) {
            const ratio = actualRate / 16000;
            const newLength = Math.floor(rawInput.length / ratio);
            const resampled = new Float32Array(newLength);
            for (let i = 0; i < newLength; i++) {
              resampled[i] = rawInput[Math.floor(i * ratio)];
            }
            pcmInput = resampled;
          }

          const base64 = floatTo16BitPcmBase64(pcmInput);
          ws.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(inputCtx.destination);
      }

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(
        `${protocol}//${window.location.host}/live?lang=${encodeURIComponent(
          languagePreference
        )}`
      );
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as {
            ready?: boolean;
            audio?: string;
            inputTranscript?: string;
            outputTranscript?: string;
            interrupted?: boolean;
            turnComplete?: boolean;
            error?: string;
            closed?: boolean;
          };

          if (msg.error) {
            serverErrorRef.current = true;
            setErrorMessage(msg.error);
            setStatus("error");
            cleanupResources();
            return;
          }

          if (msg.ready) {
            isConnectedRef.current = true;
            setStatus("listening");
            startOutputMeterLoop();

            if (pendingPromptRef.current) {
              const promptToSend = pendingPromptRef.current;
              pendingPromptRef.current = null;
              setTranscript((prev) => [
                ...prev,
                {
                  id: `user-${Date.now()}`,
                  speaker: "user",
                  text: promptToSend,
                },
              ]);
              ws.send(JSON.stringify({ text: promptToSend }));
            }
          }

          if (msg.inputTranscript) {
            appendOrUpdateTranscript("user", msg.inputTranscript);
          }

          if (msg.outputTranscript) {
            appendOrUpdateTranscript("zari", msg.outputTranscript);
          }

          if (msg.audio) {
            playAudioChunk(msg.audio);
          }

          if (msg.interrupted) {
            stopOutputPlayback();
            finalizeTurns();
          }

          if (msg.turnComplete) {
            finalizeTurns();
          }

          if (msg.closed) {
            cleanupResources();
            setStatus("idle");
          }
        } catch {
          // Ignore malformed server message
        }
      };

      ws.onerror = () => {
        if (!serverErrorRef.current) {
          serverErrorRef.current = true;
          setErrorMessage("Connection to Zari could not be established.");
          setStatus("error");
        }
        cleanupResources();
      };

      ws.onclose = () => {
        if (isConnectedRef.current) {
          cleanupResources();
          setStatus("idle");
        } else if (!serverErrorRef.current) {
          setErrorMessage("Connection to Zari closed unexpectedly.");
          setStatus("error");
          cleanupResources();
        }
      };
    },
    [
      appendOrUpdateTranscript,
      cleanupResources,
      finalizeTurns,
      languagePreference,
      playAudioChunk,
      startOutputMeterLoop,
      stopOutputPlayback,
    ]
  );

  const endSession = useCallback(() => {
    cleanupResources();
    setStatus("idle");
  }, [cleanupResources]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const sendTextMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN || !isConnectedRef.current) {
        await startSession(trimmed);
        return;
      }

      activeUserEntryIdRef.current = null;
      activeZariEntryIdRef.current = null;
      setTranscript((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          speaker: "user",
          text: trimmed,
        },
      ]);
      ws.send(JSON.stringify({ text: trimmed }));
    },
    [startSession]
  );

  const clearTranscript = useCallback(() => {
    setTranscript([]);
  }, []);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  return {
    status,
    isMuted,
    micAvailable,
    micNotice,
    errorMessage,
    transcript,
    inputLevel,
    outputLevel,
    startSession,
    endSession,
    toggleMute,
    sendTextMessage,
    clearTranscript,
  };
}
