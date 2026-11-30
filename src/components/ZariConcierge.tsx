import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
} from "lucide-react";
import { SAMPLE_PROMPTS, type LanguagePreference } from "../data/zaraData";
import type {
  LiveSessionStatus,
  TranscriptEntry,
} from "../hooks/useZariLive";
import { VoiceResonance } from "./VoiceResonance";

interface ZariConciergeProps {
  status: LiveSessionStatus;
  isMuted: boolean;
  micAvailable: boolean;
  micNotice: string | null;
  errorMessage: string | null;
  transcript: TranscriptEntry[];
  inputLevel: number;
  outputLevel: number;
  languagePreference: LanguagePreference;
  onLanguageChange: (lang: LanguagePreference) => void;
  onStart: (initialPrompt?: string) => void;
  onEnd: () => void;
  onToggleMute: () => void;
  onSendText: (text: string) => void;
  onClearTranscript: () => void;
}

const LANGUAGE_OPTIONS: { id: LanguagePreference; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
  { id: "fr", label: "Français" },
];

export function ZariConcierge({
  status,
  isMuted,
  micAvailable,
  micNotice,
  errorMessage,
  transcript,
  inputLevel,
  outputLevel,
  languagePreference,
  onLanguageChange,
  onStart,
  onEnd,
  onToggleMute,
  onSendText,
  onClearTranscript,
}: ZariConciergeProps) {
  const [textInput, setTextInput] = useState("");
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  const isActive =
    status === "connecting" || status === "listening" || status === "speaking";

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [transcript]);

  const statusMeta = (() => {
    switch (status) {
      case "connecting":
        return {
          label: "Connecting to Zari…",
          icon: <Loader2 className="w-3.5 h-3.5 animate-spin text-[#785D40]" />,
        };
      case "listening":
        return {
          label: isMuted
            ? "Microphone muted — unmute or type below"
            : micAvailable
              ? "Listening — speak in English, Spanish, or French"
              : "Connected — type below to hear Zari reply",
          icon: isMuted ? (
            <MicOff className="w-3.5 h-3.5 text-[#5C564E]" />
          ) : (
            <Mic className="w-3.5 h-3.5 text-[#1C1A17]" />
          ),
        };
      case "speaking":
        return {
          label: "Zari is speaking",
          icon: <Volume2 className="w-3.5 h-3.5 text-[#785D40]" />,
        };
      case "error":
        return {
          label: "Session unavailable",
          icon: <AlertCircle className="w-3.5 h-3.5 text-[#8B3A2B]" />,
        };
      default:
        return {
          label: "Ready for voice conversation",
          icon: <Mic className="w-3.5 h-3.5 text-[#5C564E]" />,
        };
    }
  })();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    onSendText(textInput);
    setTextInput("");
  };

  const handleLanguageSelect = (lang: LanguagePreference) => {
    onLanguageChange(lang);
    if (isActive && lang !== "auto") {
      const cue =
        lang === "es"
          ? "Por favor, continuemos en español."
          : lang === "fr"
            ? "S'il vous plaît, continuons en français."
            : "Please continue in English.";
      onSendText(cue);
    }
  };

  return (
    <section
      id="concierge"
      aria-label="Zari Voice Concierge"
      className="bg-[#FCFBF8] border border-[#1C1A17]/12 rounded-2xl p-6 sm:p-8 flex flex-col justify-between h-full"
    >
      {/* Top Bar of Card: Title + Language Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1C1A17]/10">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1C1A17] leading-tight">
            Zari Concierge
          </h2>
          <p className="text-xs text-[#5C564E] mt-0.5">
            Voice Assistant · EN / ES / FR
          </p>
        </div>

        <div
          className="inline-flex items-center gap-0.5 p-1 bg-[#EFEAE0] rounded-lg"
          role="group"
          aria-label="Preferred language"
        >
          {LANGUAGE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => handleLanguageSelect(option.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17] ${
                languagePreference === option.id
                  ? "bg-[#FCFBF8] text-[#1C1A17] shadow-xs"
                  : "text-[#5C564E] hover:text-[#1C1A17]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Center Stage: Acoustic Resonance + Controls */}
      <div className="py-7 flex flex-col items-center text-center">
        <VoiceResonance
          status={status}
          inputLevel={inputLevel}
          outputLevel={outputLevel}
        />

        <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-[#5C564E]">
          {statusMeta.icon}
          <span>{statusMeta.label}</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {!isActive ? (
            <button
              type="button"
              onClick={() => onStart()}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-[#1C1A17] text-[#F7F4EE] text-sm font-medium hover:bg-[#332E28] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17]"
            >
              <Mic className="w-4 h-4" />
              <span>Start Voice Conversation</span>
            </button>
          ) : (
            <>
              {micAvailable && (
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#1C1A17]/20 bg-[#FCFBF8] text-[#1C1A17] text-sm font-medium hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17]"
                >
                  {isMuted ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Mute</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onEnd}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1C1A17] text-[#F7F4EE] text-sm font-medium hover:bg-[#332E28] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17]"
              >
                <PhoneOff className="w-4 h-4" />
                <span>End Conversation</span>
              </button>
            </>
          )}
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="mt-4 text-xs text-[#8B3A2B] max-w-md leading-relaxed"
          >
            {errorMessage}
          </p>
        )}

        {micNotice && !errorMessage && (
          <p className="mt-4 text-xs text-[#5C564E] max-w-md leading-relaxed">
            {micNotice}
          </p>
        )}
      </div>

      {/* Bottom Area: Live Transcript or Sample Prompts + Optional Text Input */}
      <div className="pt-5 border-t border-[#1C1A17]/10 flex flex-col gap-4">
        {transcript.length === 0 ? (
          <div className="space-y-2.5">
            <p className="text-xs text-[#5C564E]">
              Suggested openings — click any prompt to begin speaking with Zari:
            </p>
            <div className="flex flex-col gap-1.5">
              {SAMPLE_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onSendText(item.prompt)}
                  className="text-left px-3 py-2 rounded-lg border border-[#1C1A17]/10 bg-[#F7F4EE]/70 hover:bg-[#EFEAE0] transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17]"
                >
                  <span className="text-xs text-[#1C1A17] leading-snug">
                    “{item.prompt}”
                  </span>
                  <span className="text-[11px] font-medium text-[#5C564E] shrink-0">
                    {item.lang}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#5C564E]">
                Conversation Transcript
              </span>
              <button
                type="button"
                onClick={onClearTranscript}
                className="text-xs text-[#5C564E] hover:text-[#1C1A17] underline underline-offset-4 cursor-pointer"
              >
                Clear
              </button>
            </div>
            <div className="max-h-44 overflow-y-auto pr-1 space-y-3">
              {transcript.map((entry) => (
                <div key={entry.id} className="text-sm leading-relaxed">
                  <span className="font-serif italic text-base text-[#785D40] mr-2">
                    {entry.speaker === "zari" ? "Zari:" : "You:"}
                  </span>
                  <span className="text-[#1C1A17]">{entry.text}</span>
                </div>
              ))}
              <div ref={transcriptEndRef} />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
          <label htmlFor="zari-text-input" className="sr-only">
            Type a question for Zari
          </label>
          <input
            id="zari-text-input"
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Or type a question in English, Español, or Français…"
            className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#F7F4EE] border border-[#1C1A17]/15 rounded-lg text-[#1C1A17] placeholder:text-[#5C564E]/75 focus:outline-none focus:border-[#1C1A17]"
          />
          <button
            type="submit"
            disabled={!textInput.trim()}
            aria-label="Send message to Zari"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#1C1A17] text-[#F7F4EE] hover:bg-[#332E28] disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17]"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
