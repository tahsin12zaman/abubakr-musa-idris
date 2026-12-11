import { person } from "@/content/person";
import { recitations } from "@/content/recitations";
import { surahs, type Surah } from "@/content/surahs";
import type { ChatReply } from "@/lib/chat-types";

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

export function answerFromSiteKnowledge(message: string): ChatReply | null {
  const query = normalize(message);

  if (/how many (surah|surahs|chapter|chapters)/.test(query)) {
    return { text: "The Qur’an has 114 surahs." };
  }

  const firstCount = query.match(/first (\d{1,3}|ten|twenty) (surah|surahs|chapter|chapters)/);
  if (firstCount) {
    const count = firstCount[1] === "ten"
      ? 10
      : firstCount[1] === "twenty"
        ? 20
        : Math.min(Number(firstCount[1]), 114);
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
