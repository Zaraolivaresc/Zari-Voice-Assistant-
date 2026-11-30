import { useState } from "react";
import { DossierSections } from "./components/DossierSections";
import { ZariConcierge } from "./components/ZariConcierge";
import { ZARA_PROFILE, type LanguagePreference } from "./data/zaraData";
import { useZariLive } from "./hooks/useZariLive";

export default function App() {
  const [languagePreference, setLanguagePreference] =
    useState<LanguagePreference>("auto");

  const {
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
  } = useZariLive(languagePreference);

  const isLive =
    status === "connecting" || status === "listening" || status === "speaking";

  const handleHeaderAction = () => {
    const el = document.getElementById("concierge");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (!isLive) {
      startSession();
    }
  };

  const handleAskZari = (prompt: string) => {
    const el = document.getElementById("concierge");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    sendTextMessage(prompt);
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1C1A17] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F4EE]/92 backdrop-blur-sm border-b border-[#1C1A17]/10">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-serif text-2xl font-medium tracking-tight text-[#1C1A17] whitespace-nowrap shrink-0"
          >
            {ZARA_PROFILE.name}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-[#5C564E]"
          >
            <a
              href="#concierge"
              className="hover:text-[#1C1A17] transition-colors whitespace-nowrap shrink-0"
            >
              Voice Concierge
            </a>
            <a
              href="#experience"
              className="hover:text-[#1C1A17] transition-colors whitespace-nowrap shrink-0"
            >
              Experience
            </a>
            <a
              href="#education"
              className="hover:text-[#1C1A17] transition-colors whitespace-nowrap shrink-0"
            >
              Education
            </a>
            <a
              href="#contact"
              className="hover:text-[#1C1A17] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={isLive ? endSession : handleHeaderAction}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1C1A17] text-[#F7F4EE] hover:bg-[#332E28] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17]"
            >
              {isLive ? "End Session" : "Speak with Zari"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-10">
        {/* Hero Split */}
        <section className="pt-12 pb-14 lg:pt-16 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-6">
              <p className="text-xs text-[#5C564E] tracking-wide">
                Paris, France
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                Luxury Client Experience
                <span className="mx-2" aria-hidden="true">
                  ·
                </span>
                Events &amp; Protocol
              </p>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-normal text-[#1C1A17] leading-[1.08] tracking-tight text-balance">
                Meet Zari, Zara Olivares’s multilingual voice concierge.
              </h1>

              <div className="space-y-4 text-[15px] sm:text-base text-[#5C564E] leading-relaxed max-w-xl">
                {ZARA_PROFILE.about.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#1C1A17]/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <button
                type="button"
                onClick={() =>
                  handleAskZari(
                    "Please introduce yourself and share what makes Zara's approach to luxury hospitality distinctive."
                  )
                }
                className="font-medium text-[#1C1A17] hover:text-[#785D40] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Ask Zari for an introduction
              </button>
              <a
                href="#experience"
                className="text-[#5C564E] hover:text-[#1C1A17] transition-colors whitespace-nowrap shrink-0"
              >
                Explore full dossier
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ZariConcierge
              status={status}
              isMuted={isMuted}
              micAvailable={micAvailable}
              micNotice={micNotice}
              errorMessage={errorMessage}
              transcript={transcript}
              inputLevel={inputLevel}
              outputLevel={outputLevel}
              languagePreference={languagePreference}
              onLanguageChange={setLanguagePreference}
              onStart={startSession}
              onEnd={endSession}
              onToggleMute={toggleMute}
              onSendText={sendTextMessage}
              onClearTranscript={clearTranscript}
            />
          </div>
        </section>

        {/* Full-Width 4-Column Summary Strip */}
        <section
          aria-label="Key highlights"
          className="border-y border-[#1C1A17]/12 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          <div className="space-y-1">
            <p className="text-xs text-[#5C564E]">Spoken Languages</p>
            <p className="font-serif text-lg text-[#1C1A17]">
              Spanish · English · French
            </p>
            <p className="text-xs text-[#5C564E]">
              Native · Fluent · Intermediate
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-[#5C564E]">Location &amp; Status</p>
            <p className="font-serif text-lg text-[#1C1A17]">Paris, France</p>
            <p className="text-xs text-[#5C564E]">
              Authorized to work in France
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-[#5C564E]">Current Studies</p>
            <p className="font-serif text-lg text-[#1C1A17]">
              MBA, EFAP Paris
            </p>
            <p className="text-xs text-[#5C564E] tabular-nums">
              Communication &amp; Strategic Marketing · 2026–2027
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-[#5C564E]">Guest Distinction</p>
            <p className="font-serif text-lg text-[#1C1A17] tabular-nums">
              ~50 Five-Star Reviews
            </p>
            <p className="text-xs text-[#5C564E]">
              Mentioned by name at Riela Bathhouse
            </p>
          </div>
        </section>

        {/* Full Editorial Dossier */}
        <DossierSections onAskZari={handleAskZari} />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#1C1A17]/10">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C564E]">
          <p>
            {ZARA_PROFILE.name}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {ZARA_PROFILE.location}
          </p>
          <div className="flex items-center gap-6">
            <a
              href={`mailto:${ZARA_PROFILE.email}`}
              className="hover:text-[#1C1A17] transition-colors"
            >
              {ZARA_PROFILE.email}
            </a>
            <a
              href="tel:+34626933895"
              className="tabular-nums hover:text-[#1C1A17] transition-colors"
            >
              {ZARA_PROFILE.phone}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
