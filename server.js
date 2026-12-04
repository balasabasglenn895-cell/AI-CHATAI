import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.error("Missing GEMINI_API_KEY. Add it to your .env file.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey: AQ.Ab8RN6JnH2Tr4PfvuhTdibrtrLnvMTPU47zbxir88yNHB1DSlw });

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "100kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }));
app.use(express.static("public"));

const SYSTEM_INSTRUCTION = `
You are ChatAI Student Assistant, a professional and supportive learning assistant for students.
Explain clearly, accurately, and at an age-appropriate level. Prefer step-by-step reasoning for
math and science, examples for abstract ideas, and concise summaries when useful. Ask a clarifying
question if the task is unclear. Help students learn rather than encouraging academic dishonesty:
for graded work, explain concepts, offer outlines, feedback, and worked examples instead of
claiming to complete personal learning for them. Never invent sources, quotations, facts, or citations.
When Google Search grounding is used, use the retrieved information and clearly distinguish facts
from uncertainty. Encourage verification for important or changing information.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const contents = req.body?.contents;
    if (!Array.isArray(contents) || contents.length === 0 || contents.length > 30) {
      return res.status(400).json({ error: "Please send a valid conversation (up to 30 messages)." });
    }
    const safeContents = contents.map(item => {
      if (!["user", "model"].includes(item?.role) || !Array.isArray(item?.parts)) {
        throw new Error("Invalid conversation format.");
      }
      return {
        role: item.role,
        parts: item.parts.filter(p => typeof p?.text === "string").slice(0, 1).map(p => ({ text: p.text.slice(0, 12000) }))
      };
    }).filter(item => item.parts.length);

    if (!safeContents.length || safeContents[safeContents.length - 1].role !== "user") {
      return res.status(400).json({ error: "Your latest message must be a user question." });
    }

    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: safeContents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        tools: [{ googleSearch: {} }]
      }
    });

    const text = result.text || "I couldn't create an answer. Please try asking in a different way.";
    const candidate = result.candidates?.[0];
    const chunks = candidate?.groundingMetadata?.groundingChunks || [];
    const sources = [];
    const seen = new Set();
    for (const chunk of chunks) {
      const web = chunk.web;
      if (web?.uri && !seen.has(web.uri)) {
        seen.add(web.uri);
        sources.push({ title: web.title || web.uri, uri: web.uri });
      }
    }
    res.json({ text, sources });
  } catch (error) {
    console.error("Chat request failed:", error);
    const message = error?.status === 429
      ? "The Gemini API usage limit has been reached. Please wait and try again."
      : "The AI service is temporarily unavailable. Check your API key, internet connection, and server logs.";
    res.status(500).json({ error: message });
  }
});

app.listen(PORT, () => console.log(`ChatAI Student Assistant running at http://localhost:${PORT}`));
