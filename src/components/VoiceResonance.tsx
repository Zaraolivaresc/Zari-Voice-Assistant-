import type { LiveSessionStatus } from "../hooks/useZariLive";

interface VoiceResonanceProps {
  status: LiveSessionStatus;
  inputLevel: number;
  outputLevel: number;
}

const BAR_WEIGHTS = [0.35, 0.6, 0.85, 1.0, 0.85, 0.6, 0.35];

export function VoiceResonance({
  status,
  inputLevel,
  outputLevel,
}: VoiceResonanceProps) {
  const isSpeaking = status === "speaking";
  const isListening = status === "listening";
  const isConnecting = status === "connecting";

  const activeEnergy = isSpeaking
    ? Math.max(0.18, outputLevel)
    : isListening
      ? Math.max(0.08, inputLevel)
      : 0;

  const outerScale = 1 + activeEnergy * 0.14;
  const middleScale = 1 + activeEnergy * 0.09;

  return (
    <div
      className="relative flex items-center justify-center w-36 h-36 mx-auto select-none"
      aria-hidden="true"
    >
      {/* Outer hairline ring */}
      <div
        className="absolute inset-0 rounded-full border border-[#1C1A17]/12 transition-transform duration-150 ease-out"
        style={{
          transform: `scale(${outerScale.toFixed(3)})`,
        }}
      />

      {/* Middle hairline ring */}
      <div
        className={`absolute inset-3 rounded-full border transition-transform duration-150 ease-out ${
          isSpeaking
            ? "border-[#785D40]/45"
            : isListening
              ? "border-[#1C1A17]/25"
              : "border-[#1C1A17]/10"
        }`}
        style={{
          transform: `scale(${middleScale.toFixed(3)})`,
        }}
      />

      {/* Core ivory medallion */}
      <div className="relative flex items-center justify-center w-24 h-24 rounded-full bg-[#F7F4EE] border border-[#1C1A17]/15">
        {status === "idle" || status === "error" ? (
          <span className="font-serif italic text-3xl text-[#1C1A17] tracking-tight">
            Z
          </span>
        ) : isConnecting ? (
          <div className="w-5 h-5 rounded-full border border-[#1C1A17]/25 border-t-[#1C1A17] animate-spin" />
        ) : (
          <div className="flex items-center justify-center gap-1.5 h-8">
            {BAR_WEIGHTS.map((weight, idx) => {
              const scaleY = 0.28 + activeEnergy * weight * 1.15;
              return (
                <span
                  key={idx}
                  className={`w-[2px] h-7 rounded-full origin-center transition-transform duration-100 ease-out ${
                    isSpeaking ? "bg-[#785D40]" : "bg-[#1C1A17]/75"
                  }`}
                  style={{
                    transform: `scaleY(${Math.min(1.25, scaleY).toFixed(3)})`,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
