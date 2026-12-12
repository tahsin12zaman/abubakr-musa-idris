import { person } from "@/content/person";
import { recitations } from "@/content/recitations";
import { surahs, type Surah } from "@/content/surahs";
import type { ChatReply } from "@/lib/chat-types";

export type ChatIntent = {
  intent:
    | "greeting"
    | "identity"
    | "teacher_info"
    | "book_trial"
    | "contact"
    | "browse_recitations"
    | "play_recitation"
    | "surah_count"
    | "surah_list"
    | "surah_info"
    | "website_help"
    | "other";
  platform?: "whatsapp" | "telegram" | "either";
  recitationNumber?: number;
  surahNumber?: number;
  start?: number;
  end?: number;
  revelationPlace?: "Meccan" | "Medinan";
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function ordinalNumber(query: string) {
  const match = query.match(/\b(\d{1,3})(?:st|nd|rd|th)?\b/);
  const number = match ? Number(match[1]) : NaN;
  return number >= 1 && number <= 114 ? number : null;
}

function findMentionedSurah(query: string): Surah | undefined {
  const normalizedQuery = normalize(query);
  const compactQuery = normalizedQuery.replace(/\s+/g, "");
  const numbered = ordinalNumber(normalizedQuery);

  if (numbered && /(surah|chapter|number|which|what)/.test(normalizedQuery)) {
    return surahs[numbered - 1];
  }

  return [...surahs]
    .sort((a, b) => b.transliteration.length - a.transliteration.length)
    .find((surah) => {
      const name = normalize(surah.transliteration);
      const withoutArticle = name.replace(/^(al|an|ar|as|ash|at|az) /, "");
      const compactName = name.replace(/\s+/g, "");
      const compactWithoutArticle = withoutArticle.replace(/\s+/g, "");
      return (
        normalizedQuery.includes(name) ||
        compactQuery.includes(compactName) ||
        (withoutArticle.length >= 4 &&
          (normalizedQuery.includes(withoutArticle) ||
            compactQuery.includes(compactWithoutArticle)))
      );
    });
}

function findSurahByEnglishTitle(query: string) {
  const normalizedQuery = normalize(query);

  return [...surahs]
    .sort((a, b) => b.englishMeaning.length - a.englishMeaning.length)
    .find((surah) => {
      const title = normalize(surah.englishMeaning);
      return normalizedQuery.includes(title) && title.length >= 3;
    });
}

function fullRecitationFor(surah: Surah) {
  return recitations.find(
    (recitation) =>
      recitation.surahNumber === surah.number && recitation.isFullSurah,
  );
}

function describeSurah(surah: Surah): ChatReply {
  const recording = fullRecitationFor(surah);
  const availability = recording
    ? " A complete recitation is available on this website."
    : " A complete recitation is not currently available on this website.";

  return {
    text:
      `Surah ${surah.transliteration} is the ${surah.number}${ordinalSuffix(surah.number)} surah of the Qur’an. ` +
      `Its commonly used English title is “${surah.englishMeaning}.” ` +
      `${surah.nameReference} It is generally classified as ${surah.revelationPlace} and has ${surah.ayahCount} ayahs.` +
      availability,
    ...(recording
      ? {
          link: {
            label: "Open this recitation",
            href: `/recitations?track=${recording.id}`,
          },
          audio: {
            recitationId: recording.id,
            title: recording.title,
          },
        }
      : {}),
  };
}

function ordinalSuffix(number: number) {
  const lastTwo = number % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return "th";
  if (number % 10 === 1) return "st";
  if (number % 10 === 2) return "nd";
  if (number % 10 === 3) return "rd";
  return "th";
}

function clampSurahNumber(number: number | undefined, fallback: number) {
  if (!Number.isFinite(number)) return fallback;
  return Math.min(114, Math.max(1, Math.trunc(number as number)));
}

export function answerFromIntent(parsed: ChatIntent): ChatReply | null {
  switch (parsed.intent) {
    case "greeting":
      return { text: "Wa Alaikum Assalam! How may I be of assistance?" };

    case "identity":
      return {
        text: "I’m Sheikh Chatbot, the assistant for this website. I’m happy to be of assistance.",
      };

    case "teacher_info":
      return { text: person.introduction };

    case "book_trial":
      return {
        text: "You can arrange a trial class here.",
        link: { label: "Book a trial class", href: "/booking" },
      };

    case "contact": {
      if (parsed.platform === "telegram") {
        return {
          text: "You can contact the teacher on Telegram.",
          link: { label: "Open Telegram", href: person.links.telegram },
        };
      }

      return {
        text:
          parsed.platform === "either"
            ? "You can contact the teacher here."
            : "You can contact the teacher on WhatsApp.",
        link: {
          label: parsed.platform === "either" ? "Contact on WhatsApp" : "Open WhatsApp",
          href: person.links.whatsapp,
        },
      };
    }

    case "browse_recitations":
      return {
        text: "You can find the available recordings here.",
        link: { label: "Browse recitations", href: "/recitations" },
      };

    case "play_recitation": {
      const index = Math.min(
        recitations.length - 1,
        Math.max(0, Math.trunc(parsed.recitationNumber ?? 1) - 1),
      );
      const recitation = recitations[index];

      if (!recitation) {
        return { text: "That recording is not currently available." };
      }

      return {
        text: `Here is ${recitation.title}.`,
        link: {
          label: "Open on the Recitations page",
          href: `/recitations?track=${recitation.id}`,
        },
        audio: { recitationId: recitation.id, title: recitation.title },
      };
    }

    case "surah_count":
      return { text: "The Qur’an has 114 surahs." };

    case "surah_list": {
      const start = clampSurahNumber(parsed.start, 1);
      const end = clampSurahNumber(parsed.end, parsed.start ? start : 114);
      const lower = Math.min(start, end);
      const upper = Math.max(start, end);
      const selected = surahs.filter(
        (surah) =>
          surah.number >= lower &&
          surah.number <= upper &&
          (!parsed.revelationPlace ||
            surah.revelationPlace === parsed.revelationPlace),
      );

      if (!selected.length) {
        return { text: "I couldn’t find any surahs matching that request." };
      }

      const qualifier = parsed.revelationPlace
        ? ` ${parsed.revelationPlace}`
        : "";
      return {
        text:
          `Here ${selected.length === 1 ? "is" : "are"} the requested${qualifier} ${selected.length === 1 ? "surah" : "surahs"}:\n` +
          selected
            .map(
              (surah) =>
                `${surah.number}. ${surah.transliteration} — ${surah.englishMeaning}`,
            )
            .join("\n"),
      };
    }

    case "surah_info": {
      const number = Number.isFinite(parsed.surahNumber)
        ? clampSurahNumber(parsed.surahNumber, 1)
        : null;
      const surah = number ? surahs[number - 1] : undefined;
      return surah
        ? describeSurah(surah)
        : { text: "Which surah would you like to know about?" };
    }

    case "website_help":
      return {
        text: "I can help you learn about the teacher, book a trial class, find contact links, browse or play recitations, and answer basic questions about the 114 surahs.",
      };

    case "other":
      return null;
  }
}

export function answerFromSiteKnowledge(message: string): ChatReply | null {
  const query = normalize(message);

  if (/how many (surah|surahs|chapter|chapters)/.test(query)) {
    return { text: "The Qur’an has 114 surahs." };
  }

  // Resolve list/count wording before single-surah ordinals. Without this,
  // "the 1st 10 surahs" can be mistaken for a request about Surah 1.
  const countWords: Record<string, number> = {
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
  const firstCount = query.match(
    /\b(?:first|1st)\s+(\d{1,3}|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty)\s+(?:surahs?|chapters?)\b/,
  );
  if (firstCount) {
    const parsedCount = countWords[firstCount[1]] ?? Number(firstCount[1]);
    const count = Math.min(Math.max(parsedCount, 1), 114);
    const names = surahs
      .slice(0, count)
      .map((surah) => `${surah.number}. ${surah.transliteration}`)
      .join("\n");
    return { text: `The first ${count} surahs are:\n${names}` };
  }

  if (
    /(list|name|what are).*(all )?(114 )?(surah|surahs|chapters)/.test(query) ||
    /names of (all )?(the )?surahs/.test(query)
  ) {
    return {
      text: surahs
        .map(
          (surah) =>
            `${surah.number}. ${surah.transliteration} — ${surah.englishMeaning}`,
        )
        .join("\n"),
    };
  }

  const surah = findMentionedSurah(query) || findSurahByEnglishTitle(query);
  if (surah) {
    return describeSurah(surah);
  }

  if (
    query.includes("who are you") ||
    query.includes("what are you") ||
    query.includes("your name")
  ) {
    return {
      text: "I’m Sheikh Chatbot, the assistant for this website. I’m happy to be of assistance.",
    };
  }

  if (
    query.includes("who is he") ||
    query.includes("teacher") ||
    query.includes("about him") ||
    query.includes(normalize(person.name))
  ) {
    return { text: person.introduction };
  }

  if (query.includes("whatsapp")) {
    return {
      text: "You can contact the teacher on WhatsApp.",
      link: { label: "Open WhatsApp", href: person.links.whatsapp },
    };
  }

  if (query.includes("telegram")) {
    return {
      text: "You can contact the teacher on Telegram.",
      link: { label: "Open Telegram", href: person.links.telegram },
    };
  }

  if (query.includes("book") || query.includes("trial") || query.includes("class")) {
    return {
      text: "You can arrange a trial class here.",
      link: { label: "Book a trial class", href: "/booking" },
    };
  }

  if (query.includes("recitation") || query.includes("audio") || query.includes("listen")) {
    return {
      text: "You can find the available recordings here.",
      link: { label: "Browse recitations", href: "/recitations" },
    };
  }

  if (
    query === "hi" ||
    query === "hello" ||
    query.includes("assalamu alaikum") ||
    query === "salam"
  ) {
    return { text: "Wa Alaikum Assalam! How may I be of assistance?" };
  }

  return null;
}
