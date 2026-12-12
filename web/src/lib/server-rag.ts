import { Lang } from "@/i18n/messages";
import { PLACES_DATASET, PlaceItem } from "@/lib/dataset";

const STOPWORDS = new Set([
  "the", "and", "was", "were", "who", "what", "when", "where", "why", "how", "which",
  "that", "this", "with", "from", "for", "are", "its", "has", "have", "does", "did",
  "can", "about", "tell", "please", "что", "как", "это", "кто", "где", "когда",
  "почему", "для", "или", "его", "она", "они", "был", "была", "есть", "при", "про",
  "bilan", "uchun", "nima", "qachon", "qayer", "qanday", "kim", "edi", "nege", "qashan",
]);

export const REFUSAL_BY_LANG: Record<Lang, string> = {
  kaa: "Bilmeymen. Bul soraw boyınsha tastıyıqlanǵan muzey bazasında maǵlıwmat joq. Jergilikli gidke muraját etiń.",
  uz: "Bilmayman. Bu savol bo‘yicha tasdiqlangan muzey bazasida ma’lumot topilmadi. Iltimos, mahalliy gidga murojaat qiling.",
  ru: "Не знаю. В проверенной музейной базе знаний нет подтверждённого фрагмента по этому вопросу. Пожалуйста, обратитесь к гиду.",
  en: "I don't know. There is no verified passage in our museum knowledge base for this question. Please ask a local guide.",
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

export async function runServerRag(question: string, lang: Lang, placeId?: string) {
  const tokens = tokenize(question);
  let bestPlace: PlaceItem | null = null;
  let bestScore = 0;

  for (const p of PLACES_DATASET) {
    const haystack = [
      p.titles[lang],
      p.summaries[lang],
      p.bodies[lang],
      p.titles.en,
      p.bodies.en,
      p.titles.ru,
      p.slug,
      p.cluster_slug,
    ]
      .join(" ")
      .toLowerCase();

    const hits = tokens.filter((t) => haystack.includes(t)).length;
    let score = tokens.length ? hits / tokens.length : 0;
    if (placeId && p.id === placeId && hits > 0) {
      score = Math.min(1, score + 0.12);
    }
    if (score > bestScore) {
      bestScore = score;
      bestPlace = p;
    }
  }

  if (!bestPlace || bestScore < 0.25) {
    return {
      message_id: `msg_${Date.now()}`,
      answer: REFUSAL_BY_LANG[lang],
      grounded: false,
      citations: [],
      lang,
      remaining_today: 9,
    };
  }

  let answerText = bestPlace.bodies[lang];
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (geminiKey) {
    try {
      const prompt = `You are a museum audio guide assistant. Answer ONLY using facts from the verified passage below. Respond concisely in language '${lang}'. Never invent facts.\n\nVERIFIED PASSAGE:\n${bestPlace.bodies[lang]}\n\nQUESTION:\n${question}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.1, maxOutputTokens: 320 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const generated = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (generated) answerText = generated;
      }
    } catch {
      // Fallback to verified passage directly
    }
  }

  return {
    message_id: `msg_${Date.now()}`,
    answer: answerText,
    grounded: true,
    citations: [
      {
        chunk_id: bestPlace.id,
        source_id: bestPlace.slug,
        source_title: bestPlace.source_refs[0]?.title || bestPlace.titles[lang],
        score: Number(bestScore.toFixed(2)),
      },
    ],
    lang,
    remaining_today: 9,
  };
}
