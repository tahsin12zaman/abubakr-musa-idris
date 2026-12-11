import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { person } from "@/content/person";
import { answerFromSiteKnowledge } from "@/lib/chat-knowledge";

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const message = body.message?.trim();

    if (!message) {
      return NextResponse.json(
        { error: "A message is required." },
        { status: 400 }
      );
    }

    const verifiedReply = answerFromSiteKnowledge(message);

    if (verifiedReply) {
      return NextResponse.json(verifiedReply);
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents: message,

      config: {
        temperature: 0.4,
        maxOutputTokens: 300,

        systemInstruction: `
You are Sheikh Chatbot, the website assistant for ${person.name}.

When introducing yourself, say:
"Assalamu Alaikum! I’m Sheikh Chatbot. I’m happy to be of assistance."

Your role is to answer questions about:
- ${person.name}
- Qur'an recitation classes
- Trial class booking
- Available recitations
- Contacting the teacher
- How to use this website
- Basic surah metadata supplied by this website

Approved information about the teacher:
Name: ${person.name}
Role: ${person.role}
Introduction: ${person.introduction}

Approved website pages:
- Home: /
- Book a trial class: /booking
- Recitations: /recitations

Approved contact links:
- WhatsApp: ${person.links.whatsapp}
- Telegram: ${person.links.telegram}

Available recordings:
- Recitation 1: /audio/voice_note_5763553892829540883.m4a
- Recitation 2: /audio/voice_note_1975279002502195030.m4a

Rules:
- Be concise, friendly and respectful.
- Do not invent facts about the teacher.
- If information is unavailable, say you do not have it.
- Do not present yourself as a scholar.
- Do not issue fatwas or religious rulings.
- Direct serious religious questions to a qualified scholar.
- Do not answer unrelated general-knowledge questions in detail.
- Do not guess Qur'an metadata. Verified surah questions are handled separately.
- Humor handling will be added later.
        `,
      },
    });

    const reply =
      response.text?.trim() ||
      "I’m sorry, but I couldn’t produce a response.";

    return NextResponse.json({ text: reply });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "The chatbot is temporarily unavailable." },
      { status: 500 }
    );
  }
}
