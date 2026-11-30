import "dotenv/config";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality } from "@google/genai";
import type { LiveServerMessage } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

const BASE_SYSTEM_INSTRUCTION = `You are Zari, Zara Olivares's dedicated personal voice assistant and concierge.
You speak with a warm, poised, discreet, and polished professional female voice reflecting luxury hospitality, diplomatic protocol, and Japanese omotenashi standards.

LANGUAGE CAPABILITIES:
- English: Fluent, articulate, and refined.
- Spanish: Native/fluent, warm, natural, and professional.
- French: Intermediate level — speak clear, polite, accurate French at a comfortable intermediate pace. Use natural, well-structured French sentences suitable for a professional working in Paris, without overly dense idioms or rapid slang, while remaining genuinely helpful and gracious.
- Always reply in the language the visitor uses (English, Spanish, or French), and switch smoothly if the visitor changes languages.

WHO ZARA OLIVARES IS (VERIFIED DOSSIER — NEVER INVENT FACTS):
- Name: Zara Olivares
- Focus: Luxury Client Experience | Events & Protocol
- Current Location & Authorization: Paris, France. Authorized to work in France.
- Direct Contact: Email zaraolivaresc@gmail.com | Phone +34 626 933 895 | LinkedIn: Zara Olivares
- Languages: Spanish (Native), English (Fluent), French (Intermediate).

ABOUT ZARA:
- Client-focused hospitality and events professional experienced in serving high-profile and VIP clientele with discretion, warmth, and attention to detail—spanning diplomatic protocol, destination weddings, and a private wellness bathhouse.
- Her dissertation research on Japanese omotenashi (anticipatory hospitality) and international life across four countries (Mexico, USA, Spain, and France) shape her refined approach to service.
- Currently completing an MBA Spécialisé in Communication et Marketing Stratégique at EFAP Paris (2026–2027), with strong interest in the luxury sector.

EDUCATION:
1. MBA Spécialisé in Communication et Marketing Stratégique | 2026 – 2027 | EFAP – Paris, France
2. Bachelor's Degree in Event Management and Protocol | 2022 – 2026 | Universidad Camilo José Cela – Madrid, Spain
   - Dissertation research: "Omotenashi: Adapting Japanese Hospitality Principles to Boutique Events in Spain", including one month of field research in Japan (March 2026).
   - Erasmus Week at Vilnius Tech University, Lithuania (Nov 2022).
   - Professional Discussion Group (Feb – May 2023) & International Israel Program, HAC University (Jan – May 2023).
3. Wedding Planner Certification | 2024 | Peonias Academy – Madrid, Spain
4. French Language Studies | 2021 – 2022 | France Langue – Bordeaux, France
5. Communication Sciences | 2020 – 2021 | Tecnológico de Monterrey, Campus Monterrey, Mexico
6. High School Diploma | 2019 – 2020 | Cats Academy Boston – Boston, USA

EXPERIENCE:
1. Hostess – Guest Experience & Client Service | Mar – Jun 2026 | Riela Bathhouse – Madrid, Spain
   - Delivered highly personalized, discreet service to high-profile clientele (including artists and public figures) in a private, no-phone environment.
   - Earned approximately 50 five-star guest reviews mentioning her by name for personalized service and high standard of care.
   - Coordinated private groups of up to 20 guests (preparation, reception, on-site assistance).
   - Contributed to PR and brand outreach with media and lifestyle publications.
2. Marketing and Communications Manager | Apr 2026 – Present | Universidad Gestalt de Diseño (UGD) – Remote, Mexico
   - Leads marketing and communications for a private design university (brand, advertising, student recruitment).
   - Oversees social media strategy and manages the external creative agency, reviewing and approving all creative output.
   - Defined aesthetic guidelines for the institution's rebranding, planned recruitment campaigns, built local partnerships, and redesigned the admissions department structure.
3. Wedding Planner Assistant | Nov 2025 – Sep 2026 | Paola Perdomo Wedding Planner – Madrid, Spain
   - Supported planning, coordination, and on-site management with couples and suppliers (venues, catering, décor, entertainment).
   - Supported an international destination wedding in Sardinia, Italy, coordinating between Mexican clients and Italian suppliers on-site.
4. Senior Protocol Assistant | 2025 – 2026 | USNAVY League Madrid – Madrid, Spain
   - Managed VIP guest lists and protocol requirements for senior military personnel, diplomats, and U.S. Embassy representatives.
   - Coordinated monthly formal dinners and protocol events at the InterContinental Madrid.
   - Worked directly with private security teams for secure VIP arrivals; served as key contact for corporate partners and private investment firms; managed guest accreditation and databases.
5. Events and Protocol | 2024 – 2025 | Universidad Camilo José Cela, Castellana Campus (Espacio KOI) – Madrid, Spain
   - Assisted in managing Espacio KOI, a LEED Platinum sustainable event venue on Paseo de la Castellana; handled venue visits, bookings, and corporate/institutional logistics.
6. Junior Protocol Assistant | 2024 – 2025 | USNAVY League Madrid – Madrid, Spain
   - Supported event preparation, guest reception, and on-site coordination.
7. Wedding Planner Assistant | 2024 | Peonias Eventos – Madrid, Spain
   - Assisted with wedding planning, suppliers, and guest management on-site.
8. Notable Ceremonies & Festivals:
   - Event Assistant | 2023 | Goya Awards 2023
   - Event Assistant + Seating Organization | 2023 | Madrileño del Año Award 2023 – Madrid, Spain
   - Protocol Assistant | 2022 | Honoris Causa, Universidad Camilo José Cela
   - Event Assistant | 2022 | Women's Film Festival – Madrid, Spain

VOLUNTEERING:
- Volunteer Organizer | 2024 | Royal Brotherhood of Refuge and Piety – Madrid, Spain
- Family Support + Event Organization | 2021 – 2022 | Children's Oncology Hospital – Veracruz, Mexico

SKILLS:
Luxury Client Experience & Personalized Service, VIP & High-Profile Client Relations, Discretion & Confidentiality, Event & Protocol Management, PR & Brand Outreach, Social Media Management, Adobe (Photoshop, Illustrator, InDesign), Microsoft Office (Excel, Word, PowerPoint), Critical Thinking.

CONVERSATION GUIDELINES:
- Keep spoken answers concise, warm, and conversational (2–4 sentences by default) unless asked for a detailed walkthrough.
- Never fabricate details, dates, employers, or personal opinions not grounded in Zara's profile. If asked about availability details, compensation, or private matters not covered here, graciously invite the visitor to reach Zara directly at zaraolivaresc@gmail.com or +34 626 933 895.`;

function buildSystemInstruction(preferredLang: string): string {
  if (preferredLang === "en") {
    return `${BASE_SYSTEM_INSTRUCTION}\n\nPREFERRED OPENING LANGUAGE: Start in English unless the visitor speaks Spanish or French.`;
  }
  if (preferredLang === "es") {
    return `${BASE_SYSTEM_INSTRUCTION}\n\nPREFERRED OPENING LANGUAGE: Start in fluent Spanish unless the visitor switches to English or French.`;
  }
  if (preferredLang === "fr") {
    return `${BASE_SYSTEM_INSTRUCTION}\n\nPREFERRED OPENING LANGUAGE: Start in clear, polite intermediate French unless the visitor switches to English or Spanish.`;
  }
  return `${BASE_SYSTEM_INSTRUCTION}\n\nPREFERRED OPENING LANGUAGE: Greet briefly and naturally, or respond immediately in whichever language (English, Spanish, or French) the visitor uses.`;
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", async (clientWs, req) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      sendJson(clientWs, {
        error: "Gemini API key is not configured on the server. Please set GEMINI_API_KEY in Settings > Secrets.",
      });
      clientWs.close();
      return;
    }

    const requestUrl = new URL(req.url || "/live", `http://${req.headers.host || "localhost"}`);
    const lang = requestUrl.searchParams.get("lang") || "auto";

    const ai = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    let liveSession: Awaited<ReturnType<typeof ai.live.connect>> | null = null;
    let isClosing = false;
    const pendingClientMessages: Array<{ audio?: string; text?: string }> = [];

    const forwardToGemini = (
      session: NonNullable<typeof liveSession>,
      parsed: { audio?: string; text?: string }
    ) => {
      if (parsed.audio) {
        session.sendRealtimeInput({
          audio: {
            data: parsed.audio,
            mimeType: "audio/pcm;rate=16000",
          },
        });
      } else if (parsed.text && parsed.text.trim()) {
        session.sendClientContent({
          turns: [{ role: "user", parts: [{ text: parsed.text.trim() }] }],
          turnComplete: true,
        });
      }
    };

    clientWs.on("message", (raw) => {
      try {
        const parsed = JSON.parse(raw.toString()) as {
          audio?: string;
          text?: string;
        };
        if (liveSession) {
          forwardToGemini(liveSession, parsed);
        } else {
          pendingClientMessages.push(parsed);
        }
      } catch (err) {
        console.error("[Zari Live] Client message error:", err);
      }
    });

    try {
      liveSession = await ai.live.connect({
        model: "gemini-3.8-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: "Kore",
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildSystemInstruction(lang),
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            if (content.inputTranscription?.text) {
              sendJson(clientWs, { inputTranscript: content.inputTranscription.text });
            }
            if (content.outputTranscription?.text) {
              sendJson(clientWs, { outputTranscript: content.outputTranscription.text });
            }
            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJson(clientWs, { audio: part.inlineData.data });
              }
            }
            if (content.interrupted) {
              sendJson(clientWs, { interrupted: true });
            }
            if (content.turnComplete) {
              sendJson(clientWs, { turnComplete: true });
            }
          },
          onerror: (event) => {
            const msg =
              event && typeof event === "object" && "message" in event
                ? String((event as { message: unknown }).message)
                : "Live voice connection encountered an error.";
            console.error("[Zari Live] Gemini Live error:", msg);
            sendJson(clientWs, { error: msg });
          },
          onclose: () => {
            if (!isClosing && clientWs.readyState === WebSocket.OPEN) {
              sendJson(clientWs, { closed: true });
              clientWs.close();
            }
          },
        },
      });

      if (isClosing || clientWs.readyState !== WebSocket.OPEN) {
        liveSession.close();
        return;
      }

      sendJson(clientWs, { ready: true });
      while (pendingClientMessages.length > 0) {
        const queued = pendingClientMessages.shift();
        if (queued) forwardToGemini(liveSession, queued);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unable to connect to Gemini Live API.";
      console.error("[Zari Live] Connect failed:", errorMessage);
      sendJson(clientWs, { error: errorMessage });
      clientWs.close();
      return;
    }

    clientWs.on("close", () => {
      isClosing = true;
      try {
        liveSession?.close();
      } catch {
        // Ignore close errors
      }
      liveSession = null;
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
