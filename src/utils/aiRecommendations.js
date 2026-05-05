import Constants from 'expo-constants';

const GROQ_API_KEY =
  typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'test'
    ? 'test-key'
    : Constants?.expoConfig?.extra?.GROQ_API_KEY ||
      Constants?.manifest?.extra?.GROQ_API_KEY ||
      process.env.EXPO_PUBLIC_GROQ_API_KEY ||
      process.env.GROQ_API_KEY ||
      '';

export async function getAIComicSuggestions(comic) {
  try {
    if (!GROQ_API_KEY) {
      console.log('Groq API anahtarı eksik!');
      return [];
    }

    const prompt = `
Sen bir çizgi roman ve figür koleksiyonu uzmanısın. Kullanıcının eklediği ürüne benzer 3 öneri sun.

Eklenen ürün:
- Başlık: "${comic.title || 'Bilinmiyor'}"
- Yazar: "${comic.author || 'Bilinmiyor'}"
- Çizer: "${comic.artist || 'Bilinmiyor'}"
- Seri: "${comic.seriesName || 'Bilinmiyor'}"
- Kategori: "${comic.category || 'Bilinmiyor'}"
- Tür: "${comic.type || 'Bilinmiyor'}" (çizgi roman/figür vb.)

Öneri kriterleri:
1. Aynı yazarın/sanatçının diğer eserleri
2. Benzer tür/kategori/tema
3. Aynı serideki diğer ürünler (varsa)
4. Aynı türden popüler alternatifler

Yanıt formatı (SADECE JSON):
[
  {
    "title": "Öneri Başlığı",
    "author": "Yazar/Üretici",
    "reason": "Neden benziyor (kısa açıklama)"
  }
]

ÖNEMLİ: SADECE JSON formatında yanıt ver, başka açıklama ekleme.
`;

    console.log('Groq AI isteği gönderiliyor...');

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              'Sen bir çizgi roman ve koleksiyon uzmanısın. Kullanıcılara benzer ürünler öneriyorsun.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));

      if (res.status === 429) {
        console.log('Groq rate limit! Biraz bekleyin.');
        return { error: 'rate_limit' };
      }

      console.log('Groq API hatası:', res.status, errorData);
      return [];
    }

    const json = await res.json();
    const text = json.choices?.[0]?.message?.content?.trim();

    if (!text) {
      console.log('Groq yanıtı boş');
      return [];
    }

    console.log('Groq yanıtı:', text);

    const parsed = safeParseJsonFromLLM(text);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch (err) {
    console.warn('getAIComicSuggestions error:', err);
    return [];
  }
}

// === MANGA ONERILERI ===
export async function getAIMangaSuggestions(manga) {
  try {
    if (!GROQ_API_KEY) {
      console.log('Groq API anahtari eksik!');
      return [];
    }

    const prompt = `
You are a manga collection expert. Provide 3 similar manga recommendations.

Added manga:
- Title: "${manga.title || 'Unknown'}"
- Author: "${manga.author || manga.mangaka || 'Unknown'}"
- Series: "${manga.seriesName || manga.series || 'Unknown'}"
- Publisher: "${manga.publisher || 'Unknown'}"
- Genre: "${manga.genre || manga.category || 'Unknown'}"
- Demographic: "${manga.demographic || 'Unknown'}"
- Volume: "${manga.volume || manga.issueNumber || 'Unknown'}"
- Year: "${manga.year || 'Unknown'}"

Recommendation criteria:
1. Same author or series
2. Similar genre/demographic
3. Popular alternatives in the same theme

Response format (JSON ONLY):
[
  {
    "title": "Recommendation Title",
    "author": "Author/Publisher",
    "reason": "Short reason"
  }
]

IMPORTANT: Respond with JSON only.
`;

    console.log('Groq AI istegi gonderiliyor (Manga)...');

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              'You are a manga collection expert. Provide similar manga recommendations.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 600,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));

      if (res.status === 429) {
        console.log('Groq rate limit! Biraz bekleyin.');
        return { error: 'rate_limit' };
      }

      console.log('Groq API hatasi (Manga):', res.status, errorData);
      return [];
    }

    const json = await res.json();
    const text = json.choices?.[0]?.message?.content?.trim();

    if (!text) {
      console.log('Groq yaniti bos (Manga)');
      return [];
    }

    console.log('Groq yaniti (Manga):', text);

    const parsed = safeParseJsonFromLLM(text);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch (err) {
    console.warn('getAIMangaSuggestions error:', err);
    return [];
  }
}

// === FIGUR ONERILERI ===
export async function getAIFigureSuggestions(figure) {
  try {
    if (!GROQ_API_KEY) {
      console.log('Groq API anahtarı eksik!');
      return [];
    }

    const prompt = `
Sen bir figür ve koleksiyon uzmanısın. Kullanıcının eklediği figüre benzer 3 öneri sun.

Eklenen figür:
- İsim: "${figure.name || 'Bilinmiyor'}"
- Marka: "${figure.brand || 'Bilinmiyor'}"
- Seri/Line: "${figure.series || figure.line || 'Bilinmiyor'}"
- Karakter: "${figure.character || 'Bilinmiyor'}"
- Ölçek: "${figure.scale || 'Bilinmiyor'}"
- Materyal: "${figure.material || 'Bilinmiyor'}"
- Kategori: "${figure.category || 'Bilinmiyor'}"

Öneri kriterleri:
1. Aynı karakter/franchise'ın diğer figürleri
2. Aynı marka/serinin diğer ürünleri
3. Benzer ölçek/materyal kombinasyonu
4. Aynı türden popüler alternatifler

Yanıt formatı (SADECE JSON):
[
  {
    "title": "Figür İsmi",
    "author": "Marka/Üretici",
    "reason": "Neden benziyor (kısa açıklama)"
  }
]

ÖNEMLİ: SADECE JSON formatında yanıt ver, başka açıklama ekleme.
`;

    console.log('Groq AI isteği gönderiliyor (Figür)...');

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              'Sen bir figür ve koleksiyon uzmanısın. Kullanıcılara benzer ürünler öneriyorsun.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));

      if (res.status === 429) {
        console.log('Groq rate limit! Biraz bekleyin.');
        return { error: 'rate_limit' };
      }

      console.log('Groq API hatası:', res.status, errorData);
      return [];
    }

    const json = await res.json();
    const text = json.choices?.[0]?.message?.content?.trim();

    if (!text) {
      console.log('Groq yanıtı boş');
      return [];
    }

    console.log('Groq yanıtı (Figür):', text);

    const parsed = safeParseJsonFromLLM(text);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch (err) {
    console.warn('getAIFigureSuggestions error:', err);
    return [];
  }
}

// === MODEL ARABA ONERILERI ===
export async function getAIModelCarSuggestions(car) {
  try {
    if (!GROQ_API_KEY) {
      console.log('Groq API anahtarı eksik!');
      return [];
    }

    const prompt = `
Sen bir model araba ve Hot Wheels koleksiyonu uzmanısın. Kullanıcının eklediği araca benzer 3 öneri sun.

Eklenen araç:
- Model: "${car.model || 'Bilinmiyor'}"
- Marka: "${car.brand || 'Bilinmiyor'}"
- Seri: "${car.series || 'Bilinmiyor'}"
- Yıl: "${car.year || 'Bilinmiyor'}"
- Ölçek: "${car.scale || 'Bilinmiyor'}"
- Renk: "${car.color || 'Bilinmiyor'}"
- Üretici: "${car.manufacturer || 'Bilinmiyor'}"

Öneri kriterleri:
1. Aynı seri/koleksiyonun diğer araçları
2. Aynı marka/üreticinin benzer modelleri
3. Benzer ölçek ve tarz
4. Aynı türden popüler alternatifler

Yanıt formatı (SADECE JSON):
[
  {
    "title": "Model İsmi",
    "author": "Marka/Üretici",
    "reason": "Neden benziyor (kısa açıklama)"
  }
]

ÖNEMLİ: SADECE JSON formatında yanıt ver, başka açıklama ekleme.
`;

    console.log('Groq AI isteği gönderiliyor (Model Araba)...');

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content:
              'Sen bir model araba ve Hot Wheels koleksiyonu uzmanısın. Kullanıcılara benzer ürünler öneriyorsun.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));

      if (res.status === 429) {
        console.log('Groq rate limit! Biraz bekleyin.');
        return { error: 'rate_limit' };
      }

      console.log('Groq API hatası:', res.status, errorData);
      return [];
    }

    const json = await res.json();
    const text = json.choices?.[0]?.message?.content?.trim();

    if (!text) {
      console.log('Groq yanıtı boş');
      return [];
    }

    console.log('Groq yanıtı (Model Araba):', text);

    const parsed = safeParseJsonFromLLM(text);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch (err) {
    console.warn('getAIModelCarSuggestions error:', err);
    return [];
  }
}

// === CARD RECOMMENDATIONS ===
export async function getAICardSuggestions(card) {
  try {
    if (!GROQ_API_KEY) {
      console.log('Groq API key missing!');
      return [];
    }

    const prompt = `
You are a trading card collection expert. Provide 3 similar card recommendations.

Added card:
- Card Name: "${card.cardName || card.name || 'Unknown'}"
- Game: "${card.game || 'Unknown'}"
- Set: "${card.setName || card.set || 'Unknown'}"
- Set Code: "${card.setCode || 'Unknown'}"
- Card Number: "${card.cardNumber || card.number || 'Unknown'}"
- Rarity: "${card.rarity || 'Unknown'}"
- Artist: "${card.artist || 'Unknown'}"
- Stage/Type: "${card.stageType || card.type || 'Unknown'}"

Recommendation criteria:
1. Same game and same/related set
2. Similar rarity or role in deck/collection
3. Popular alternatives collectors also seek

Response format (JSON ONLY):
[
  {
    "title": "Card Name",
    "author": "Set / Game",
    "reason": "Short reason"
  }
]

IMPORTANT: Respond with JSON only.
`;

    console.log('Sending Groq AI request (Cards)...');

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a trading card collection expert.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 700,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      if (res.status === 429) {
        console.log('Groq rate limit hit.');
        return { error: 'rate_limit' };
      }
      console.log('Groq API error (Cards):', res.status, errorData);
      return [];
    }

    const json = await res.json();
    const text = json.choices?.[0]?.message?.content?.trim();
    if (!text) return [];

    const parsed = safeParseJsonFromLLM(text);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch (err) {
    console.warn('getAICardSuggestions error:', err);
    return [];
  }
}

function safeParseJsonFromLLM(text) {
  try {
    const cleaned = normalizeLLMJson(text);
    if (!cleaned) return null;
    return JSON.parse(cleaned);
  } catch (parseError) {
    // Parse hatası fatal değil.
    console.warn('JSON parse hatası:', String(parseError?.message || parseError));
    return null;
  }
}

function normalizeLLMJson(text) {
  const raw = String(text || '')
    .replace(/```json\\n?/gi, '')
    .replace(/```\\n?/g, '')
    .trim();

  if (!raw) return '';

  const arrayStart = raw.indexOf('[');
  const arrayEnd = raw.lastIndexOf(']');
  if (arrayStart !== -1 && arrayEnd !== -1 && arrayEnd > arrayStart) {
    return raw
      .slice(arrayStart, arrayEnd + 1)
      .replace(/,\\s*([}\\]])/g, '$1')
      .trim();
  }

  const objStart = raw.indexOf('{');
  const objEnd = raw.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    return raw
      .slice(objStart, objEnd + 1)
      .replace(/,\\s*([}\\]])/g, '$1')
      .trim();
  }

  return raw.replace(/,\\s*([}\\]])/g, '$1').trim();
}
