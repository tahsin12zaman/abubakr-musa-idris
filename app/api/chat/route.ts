import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { person } from "@/content/person";
import {
  answerFromIntent,
  answerFromSiteKnowledge,
  type ChatIntent,
} from "@/lib/chat-knowledge";

type HistoryItem = {
  role: "user" | "assistant";
  text: string;
};

function safeHistory(value: unknown): HistoryItem[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is HistoryItem =>
        Boolean(item) &&
        typeof item === "object" &&
        ((item as HistoryItem).role === "user" ||
          (item as HistoryItem).role === "assistant") &&
        typeof (item as HistoryItem).text === "string",
    )
    .slice(-8)
    .map((item) => ({ ...item, text: item.text.slice(0, 800) }));
}

function containsDisallowedLanguage(value: string) {
  const normalized = value
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[@4]/g, "a")
    .replace(/[!1|]/g, "i")
    .replace(/3/g, "e")
    .replace(/0/g, "o")
    .replace(/\$/g, "s");
  const words = normalized.replace(/[^a-z]+/g, " ");

  return (
    /\b(?:fuck(?:ed|er|ers|ing|s)?|motherfuck(?:er|ers|ing)?|shit(?:head|heads|ty|ting|s)?|bullshit|bitch(?:es|ing|y)?|asshole(?:s)?|bastard(?:s)?|cunt(?:s)?)\b/.test(words) ||
    /f[^a-z]*u[^a-z]*c[^a-z]*k|s[^a-z]*h[^a-z]*i[^a-z]*t|b[^a-z]*i[^a-z]*t[^a-z]*c[^a-z]*h/.test(normalized)
  );
}

function parseIntent(text: string): ChatIntent | null {
  try {
    const cleaned = text
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");
    const parsed = JSON.parse(cleaned) as ChatIntent;

    return typeof parsed.intent === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function numberWord(value: string) {
  const words: Record<string, number> = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    twenty: 20,
    thirty: 30,
    forty: 40,
    fifty: 50,
  };

  return words[value] ?? Number(value);
}

function validateNumericIntent(intent: ChatIntent, message: string): ChatIntent {
  const query = message
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const numericToken = "(?:\\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty)";
  const firstPattern = new RegExp(
    `\\b(?:first|1st)\\s+(${numericToken})\\s+(?:surahs?|chapters?)\\b`,
  );
  const firstMatch = query.match(firstPattern);

  if (firstMatch) {
    return {
      ...intent,
      intent: "surah_list",
      start: 1,
      end: Math.min(114, numberWord(firstMatch[1])),
      surahNumber: undefined,
    };
  }

  const rangePattern = new RegExp(
    `\\b(${numericToken})(?:st|nd|rd|th)?\\s+(?:to|through|thru|until|-)\\s+(${numericToken})(?:st|nd|rd|th)?\\b`,
  );
  const rangeMatch = query.match(rangePattern);

  if (rangeMatch && /(surah|chapter)/.test(query)) {
    return {
      ...intent,
      intent: "surah_list",
      start: Math.min(114, Math.max(1, numberWord(rangeMatch[1]))),
      end: Math.min(114, Math.max(1, numberWord(rangeMatch[2]))),
      surahNumber: undefined,
    };
  }

  return intent;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = body.message?.trim();
    const history = safeHistory(body.history);

    if (!message) {
      return NextResponse.json(
        { error: "A message is required." },
        { status: 400 }
      );
    }

    if (containsDisallowedLanguage(message)) {
      return NextResponse.json({
        text: "Let’s keep the conversation respectful and halal. I’m happy to help when the question is phrased without vulgar or abusive language.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
    let verifiedReply = null;

    if (ai) {
      try {
        const intentResponse = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: `Recent conversation:\n${JSON.stringify(history)}\n\nCurrent visitor message:\n${message}`,
          config: {
            temperature: 0,
            maxOutputTokens: 180,
            responseMimeType: "application/json",
            systemInstruction: `
You are the intent interpreter for Sheikh Chatbot. Understand natural wording,
misspellings, shorthand, ranges, pronouns, and follow-up questions using the
recent conversation. Return exactly one JSON object and nothing else.

Allowed intent values:
- greeting
- identity
- teacher_info
- book_trial
- contact
- browse_recitations
- play_recitation
- surah_count
- surah_list
- surah_info
- website_help
- other

Optional fields:
- platform: "whatsapp", "telegram", or "either"
- recitationNumber: the site's recording number
- surahNumber: 1 through 114
- start and end: inclusive surah-number range
- revelationPlace: "Meccan" or "Medinan"

Interpret examples by meaning, not exact wording:
- "what are the 1st 10 chapters" => {"intent":"surah_list","start":1,"end":10}
- "chapters twenty thru thirty" => {"intent":"surah_list","start":20,"end":30}
- "which ones are medinan" => {"intent":"surah_list","start":1,"end":114,"revelationPlace":"Medinan"}
- "what's number 36" in a surah discussion => {"intent":"surah_info","surahNumber":36}
- "what about the next one" after surah 36 => {"intent":"surah_info","surahNumber":37}
- "got whatsapp?" => {"intent":"contact","platform":"whatsapp"}
- "how do I reach him" => {"intent":"contact","platform":"either"}
- "play the second one" => {"intent":"play_recitation","recitationNumber":2}
- "where do I sign up" => {"intent":"book_trial"}

For a request for one surah's name, meaning, title origin, ayah count,
classification, or full-recitation availability, use surah_info and identify
the surahNumber. Never answer the question yourself; only classify it.
            `,
          },
        });

        const parsedIntent = parseIntent(intentResponse.text ?? "");
        const intent = parsedIntent
          ? validateNumericIntent(parsedIntent, message)
          : null;
        verifiedReply = intent ? answerFromIntent(intent) : null;
      } catch (error) {
        console.error("Chat intent error:", error);
      }
    }

    // This conservative matcher keeps core website answers available if the
    // AI service is temporarily unavailable.
    verifiedReply ??= answerFromSiteKnowledge(message);

    if (verifiedReply) {
      return NextResponse.json(verifiedReply);
    }

    if (!ai) {
      return NextResponse.json(
        {
          text: "I don’t have information about that yet. I can help with the teacher, trial classes, contact links, recitations, and basic surah information.",
        },
      );
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",

      contents: `Recent conversation:\n${JSON.stringify(history)}\n\nCurrent visitor message:\n${message}`,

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
      {
        text: "I’m not quite sure what you mean. Could you rephrase that or add a little more detail?",
      },
    );
  }
}
