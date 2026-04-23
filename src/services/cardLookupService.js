const LOOKUP_TIMEOUT_MS = 9000;
const SCRYFALL_HEADERS = {
  Accept: 'application/json',
  'User-Agent': 'CollectEmAll/1.0 (+https://collectemallapp.com)',
};

function toText(value) {
  return String(value || '').trim();
}

function sanitizeSetCode(value) {
  return toText(value)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
}

function sanitizeCardNumber(value) {
  return toText(value).replace(/\s+/g, '');
}

function sanitizeMtgCollectorNumber(value) {
  const raw = sanitizeCardNumber(value).toLowerCase().replace(/^#/, '');
  if (!raw) return '';
  const noSlash = raw.split('/')[0];
  return noSlash.replace(/[^a-z0-9]/g, '');
}

function looksLikeMtgSetCode(value) {
  const clean = sanitizeSetCode(value);
  if (!clean) return false;
  if (/^\d+$/.test(clean)) return false;
  // MTG set codes are short alpha-numeric values (e.g. mh2, bro, neo).
  return /^[a-z0-9-]{2,8}$/.test(clean);
}

function resolveMtgSetCode(setCode, setName) {
  const direct = sanitizeSetCode(setCode);
  if (direct) return direct;
  if (looksLikeMtgSetCode(setName)) return sanitizeSetCode(setName);
  return '';
}

function normalizeGameKey(value) {
  const v = toText(value).toLowerCase();
  if (!v) return '';
  if (v.includes('pok') || v.includes('pokemon')) return 'pokemon';
  if (v.includes('magic') || v.includes('mtg')) return 'mtg';
  if (v.includes('yu') || v.includes('yugioh') || v.includes('yu-gi-oh') || v.includes('ygo')) {
    return 'yugioh';
  }
  return '';
}

async function fetchJsonWithTimeout(url, timeoutMs = LOOKUP_TIMEOUT_MS, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const { headers = {}, ...restOptions } = options || {};
    const res = await fetch(url, {
      ...restOptions,
      headers,
      signal: controller.signal,
    });
    const json = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, json };
  } finally {
    clearTimeout(timer);
  }
}

function pickCardImage(item) {
  if (!item || typeof item !== 'object') return '';
  return (
    item.images?.large ||
    item.images?.small ||
    item.image_uris?.large ||
    item.image_uris?.normal ||
    item.card_images?.[0]?.image_url_cropped ||
    item.card_images?.[0]?.image_url ||
    item.image ||
    ''
  );
}

function quoteValue(value) {
  return `"${String(value || '').replace(/"/g, '').trim()}"`;
}

async function lookupPokemonBySetAndNumber({ setCode, setName, cardNumber }) {
  const number = sanitizeCardNumber(cardNumber);
  if (!number) return { item: null, reason: 'missing' };

  const queries = [];
  const cleanSetCode = sanitizeSetCode(setCode);
  const cleanSetName = toText(setName);

  if (cleanSetCode) {
    queries.push(`set.id:${cleanSetCode} number:${quoteValue(number)}`);
    queries.push(`set.ptcgoCode:${cleanSetCode.toUpperCase()} number:${quoteValue(number)}`);
  }
  if (cleanSetName) {
    queries.push(`set.name:${quoteValue(cleanSetName)} number:${quoteValue(number)}`);
  }

  let rateLimited = false;
  for (const q of queries) {
    const url = `https://api.pokemontcg.io/v2/cards?q=${encodeURIComponent(q)}&pageSize=1`;
    const { status, json } = await fetchJsonWithTimeout(url);
    if (status === 429) rateLimited = true;
    const card = Array.isArray(json?.data) ? json.data[0] : null;
    if (!card) continue;
    return {
      item: {
        title: card.name || '',
        game: 'Pokemon',
        setName: card.set?.name || cleanSetName,
        setCode: card.set?.ptcgoCode || card.set?.id || cleanSetCode,
        cardNumber: card.number || number,
        rarity: card.rarity || '',
        image: pickCardImage(card),
        notes: card.flavorText || card.rules?.[0] || '',
      },
      source: 'pokemon',
    };
  }
  return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };
}

async function lookupMtgBySetAndNumber({ setCode, setName, cardNumber }) {
  const number = sanitizeMtgCollectorNumber(cardNumber);
  if (!number) return { item: null, reason: 'missing' };

  const cleanSetCode = resolveMtgSetCode(setCode, setName);
  const cleanSetName = toText(setName);
  let rateLimited = false;

  if (cleanSetCode) {
    const exactUrl = `https://api.scryfall.com/cards/${encodeURIComponent(cleanSetCode)}/${encodeURIComponent(number)}`;
    const exact = await fetchJsonWithTimeout(exactUrl, LOOKUP_TIMEOUT_MS, { headers: SCRYFALL_HEADERS });
    if (exact.status === 429) rateLimited = true;
    if (exact.ok && exact.json?.id) {
      const card = exact.json;
      return {
        item: {
          title: card.name || '',
          game: 'Magic: The Gathering',
          setName: card.set_name || cleanSetName,
          setCode: card.set || cleanSetCode,
          cardNumber: card.collector_number || number,
          rarity: card.rarity || '',
          image: pickCardImage(card),
          notes: card.type_line || '',
        },
        source: 'scryfall_exact',
      };
    }
  }

  const queries = [];
  if (cleanSetCode) {
    queries.push(`set:${cleanSetCode} collector_number:${number}`);
    queries.push(`set:${cleanSetCode} cn:${number}`);
  }
  if (cleanSetName) {
    queries.push(`set_name:${quoteValue(cleanSetName)} collector_number:${number}`);
  }

  for (const q of queries) {
    const url = `https://api.scryfall.com/cards/search?q=${encodeURIComponent(q)}&order=set`;
    const { status, json } = await fetchJsonWithTimeout(url, LOOKUP_TIMEOUT_MS, { headers: SCRYFALL_HEADERS });
    if (status === 429) rateLimited = true;
    const card = Array.isArray(json?.data) ? json.data[0] : null;
    if (!card) continue;
    return {
      item: {
        title: card.name || '',
        game: 'Magic: The Gathering',
        setName: card.set_name || cleanSetName,
        setCode: card.set || cleanSetCode,
        cardNumber: card.collector_number || number,
        rarity: card.rarity || '',
        image: pickCardImage(card),
        notes: card.type_line || '',
      },
      source: 'scryfall_search',
    };
  }

  return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };
}

async function lookupYugiohBySetAndNumber({ setCode, setName, cardNumber }) {
  const number = sanitizeCardNumber(cardNumber);
  if (!number) return { item: null, reason: 'missing' };

  const cleanSetCode = toText(setCode).toUpperCase().replace(/\s+/g, '');
  const cleanSetName = toText(setName);
  let rateLimited = false;

  if (cleanSetCode) {
    const cardSetCode = `${cleanSetCode}-${number}`;
    const byCodeUrl = `https://db.ygoprodeck.com/api/v7/cardinfo.php?cardsetcode=${encodeURIComponent(cardSetCode)}`;
    const byCode = await fetchJsonWithTimeout(byCodeUrl);
    if (byCode.status === 429) rateLimited = true;
    const card = Array.isArray(byCode.json?.data) ? byCode.json.data[0] : null;
    if (card) {
      return {
        item: {
          title: card.name || '',
          game: 'Yu-Gi-Oh!',
          setName: cleanSetName || card.card_sets?.[0]?.set_name || '',
          setCode: cleanSetCode,
          cardNumber: number,
          rarity: card.card_sets?.find((s) => (s?.set_code || '').includes(cleanSetCode))?.set_rarity || '',
          image: pickCardImage(card),
          notes: card.type || '',
        },
        source: 'ygoprodeck_setcode',
      };
    }
  }

  if (/^\d{7,}$/.test(number)) {
    const byIdUrl = `https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${encodeURIComponent(number)}`;
    const byId = await fetchJsonWithTimeout(byIdUrl);
    if (byId.status === 429) rateLimited = true;
    const card = Array.isArray(byId.json?.data) ? byId.json.data[0] : null;
    if (card) {
      const matchedSet =
        card.card_sets?.find((setItem) =>
          cleanSetCode ? String(setItem?.set_code || '').includes(cleanSetCode) : true
        ) || card.card_sets?.[0];
      return {
        item: {
          title: card.name || '',
          game: 'Yu-Gi-Oh!',
          setName: matchedSet?.set_name || cleanSetName || '',
          setCode: cleanSetCode || (matchedSet?.set_code ? String(matchedSet.set_code).split('-')[0] : ''),
          cardNumber: number,
          rarity: matchedSet?.set_rarity || '',
          image: pickCardImage(card),
          notes: card.type || '',
        },
        source: 'ygoprodeck_passcode',
      };
    }
  }

  return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };
}

async function lookupPokemonByName({ name, setCode, setName, cardNumber }) {
  const cleanName = toText(name);
  if (!cleanName) return { item: null, reason: 'missing' };
  const cleanSetCode = sanitizeSetCode(setCode);
  const cleanSetName = toText(setName);
  const cleanNumber = sanitizeCardNumber(cardNumber);

  const queries = [];
  if (cleanSetCode && cleanNumber) queries.push(`set.id:${cleanSetCode} number:${quoteValue(cleanNumber)}`);
  if (cleanSetCode) queries.push(`set.id:${cleanSetCode} name:${quoteValue(cleanName)}`);
  if (cleanSetName) queries.push(`set.name:${quoteValue(cleanSetName)} name:${quoteValue(cleanName)}`);
  queries.push(`name:${quoteValue(cleanName)}`);

  let rateLimited = false;
  for (const q of queries) {
    const url = `https://api.pokemontcg.io/v2/cards?q=${encodeURIComponent(q)}&pageSize=1`;
    const { status, json } = await fetchJsonWithTimeout(url);
    if (status === 429) rateLimited = true;
    const card = Array.isArray(json?.data) ? json.data[0] : null;
    if (!card) continue;
    return {
      item: {
        title: card.name || cleanName,
        game: 'Pokemon',
        setName: card.set?.name || cleanSetName,
        setCode: card.set?.ptcgoCode || card.set?.id || cleanSetCode,
        cardNumber: card.number || cleanNumber,
        rarity: card.rarity || '',
        image: pickCardImage(card),
        notes: card.flavorText || card.rules?.[0] || '',
      },
      source: 'pokemon_name',
    };
  }

  return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };
}

async function lookupMtgByName({ name, setCode, setName, cardNumber }) {
  const cleanName = toText(name);
  if (!cleanName) return { item: null, reason: 'missing' };
  const cleanSetCode = resolveMtgSetCode(setCode, setName);
  const cleanSetName = toText(setName);
  const cleanNumber = sanitizeMtgCollectorNumber(cardNumber);
  let rateLimited = false;

  // Scryfall named endpoint is the most reliable way for MTG name lookups.
  const namedUrls = [];
  if (cleanSetCode) {
    namedUrls.push(
      `https://api.scryfall.com/cards/named?exact=${encodeURIComponent(cleanName)}&set=${encodeURIComponent(
        cleanSetCode
      )}`
    );
    namedUrls.push(
      `https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(cleanName)}&set=${encodeURIComponent(
        cleanSetCode
      )}`
    );
  }
  namedUrls.push(`https://api.scryfall.com/cards/named?exact=${encodeURIComponent(cleanName)}`);
  namedUrls.push(`https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(cleanName)}`);

  for (const url of namedUrls) {
    const named = await fetchJsonWithTimeout(url, LOOKUP_TIMEOUT_MS, { headers: SCRYFALL_HEADERS });
    if (named.status === 429) rateLimited = true;
    if (named.ok && named.json?.id) {
      const card = named.json;
      if (cleanNumber && String(card.collector_number || '').toLowerCase() !== cleanNumber) continue;
      if (cleanSetName && card.set_name) {
        const apiSet = String(card.set_name).toLowerCase();
        const inputSet = cleanSetName.toLowerCase();
        if (!apiSet.includes(inputSet) && !inputSet.includes(apiSet)) continue;
      }
      return {
        item: {
          title: card.name || cleanName,
          game: 'Magic: The Gathering',
          setName: card.set_name || cleanSetName,
          setCode: card.set || cleanSetCode,
          cardNumber: card.collector_number || cleanNumber,
          rarity: card.rarity || '',
          image: pickCardImage(card),
          notes: card.type_line || '',
        },
        source: 'scryfall_named',
      };
    }
  }

  const queries = [];
  if (cleanSetCode && cleanNumber) queries.push(`set:${cleanSetCode} collector_number:${cleanNumber}`);
  if (cleanSetCode && cleanNumber) queries.push(`set:${cleanSetCode} cn:${cleanNumber}`);
  if (cleanSetCode) queries.push(`set:${cleanSetCode} name:${quoteValue(cleanName)}`);
  if (cleanSetName) queries.push(`set_name:${quoteValue(cleanSetName)} name:${quoteValue(cleanName)}`);
  queries.push(`name:${quoteValue(cleanName)}`);

  for (const q of queries) {
    const url = `https://api.scryfall.com/cards/search?q=${encodeURIComponent(q)}&order=set`;
    const { status, json } = await fetchJsonWithTimeout(url, LOOKUP_TIMEOUT_MS, { headers: SCRYFALL_HEADERS });
    if (status === 429) rateLimited = true;
    const card = Array.isArray(json?.data) ? json.data[0] : null;
    if (!card) continue;
    return {
      item: {
        title: card.name || cleanName,
        game: 'Magic: The Gathering',
        setName: card.set_name || cleanSetName,
        setCode: card.set || cleanSetCode,
        cardNumber: card.collector_number || cleanNumber,
        rarity: card.rarity || '',
        image: pickCardImage(card),
        notes: card.type_line || '',
      },
      source: 'mtg_name',
    };
  }

  return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };
}

async function lookupYugiohByName({ name, setCode, cardNumber }) {
  const cleanName = toText(name);
  if (!cleanName) return { item: null, reason: 'missing' };
  const cleanSetCode = toText(setCode).toUpperCase().replace(/\s+/g, '');
  const cleanNumber = sanitizeCardNumber(cardNumber);

  const url = `https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(cleanName)}`;
  const { status, json } = await fetchJsonWithTimeout(url);
  const rateLimited = status === 429;
  const list = Array.isArray(json?.data) ? json.data : [];
  if (!list.length) return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };

  const pick = list.find((card) => {
    const sets = Array.isArray(card?.card_sets) ? card.card_sets : [];
    if (cleanSetCode && !sets.some((s) => String(s?.set_code || '').includes(cleanSetCode))) {
      return false;
    }
    if (cleanNumber) {
      const hasNoInSet = sets.some((s) => {
        const setCodeRaw = String(s?.set_code || '');
        const no = setCodeRaw.split('-').pop();
        return String(no || '') === cleanNumber;
      });
      const passcodeMatch = String(card?.id || '') === cleanNumber;
      if (!hasNoInSet && !passcodeMatch) return false;
    }
    return true;
  }) || list[0];

  const matchedSet =
    pick.card_sets?.find((s) => {
      const code = String(s?.set_code || '');
      if (cleanSetCode && !code.includes(cleanSetCode)) return false;
      if (cleanNumber) return code.split('-').pop() === cleanNumber;
      return true;
    }) ||
    pick.card_sets?.[0];

  return {
    item: {
      title: pick.name || cleanName,
      game: 'Yu-Gi-Oh!',
      setName: matchedSet?.set_name || '',
      setCode: cleanSetCode || (matchedSet?.set_code ? String(matchedSet.set_code).split('-')[0] : ''),
      cardNumber: cleanNumber || (matchedSet?.set_code ? String(matchedSet.set_code).split('-').pop() : ''),
      rarity: matchedSet?.set_rarity || '',
      image: pickCardImage(pick),
      notes: pick.type || '',
    },
    source: 'yugioh_name',
  };
}

export async function lookupCardBySetAndNumber(payload = {}) {
  const gameKey = normalizeGameKey(payload?.game);
  const order =
    gameKey === 'pokemon'
      ? ['pokemon', 'mtg', 'yugioh']
      : gameKey === 'mtg'
        ? ['mtg', 'pokemon', 'yugioh']
        : gameKey === 'yugioh'
          ? ['yugioh', 'pokemon', 'mtg']
          : ['pokemon', 'mtg', 'yugioh'];

  let rateLimited = false;
  for (const provider of order) {
    const result =
      provider === 'pokemon'
        ? await lookupPokemonBySetAndNumber(payload)
        : provider === 'mtg'
          ? await lookupMtgBySetAndNumber(payload)
          : await lookupYugiohBySetAndNumber(payload);

    if (result?.reason === 'rate_limited') rateLimited = true;
    if (result?.item) return result;
  }

  return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };
}

export async function lookupCardByName(payload = {}) {
  const runLookup = async (inputPayload) => {
    const gameKey = normalizeGameKey(inputPayload?.game);
    const order =
      gameKey === 'pokemon'
        ? ['pokemon', 'mtg', 'yugioh']
        : gameKey === 'mtg'
          ? ['mtg', 'pokemon', 'yugioh']
          : gameKey === 'yugioh'
            ? ['yugioh', 'pokemon', 'mtg']
            : ['pokemon', 'mtg', 'yugioh'];

    let rateLimited = false;
    for (const provider of order) {
      const result =
        provider === 'pokemon'
          ? await lookupPokemonByName(inputPayload)
          : provider === 'mtg'
            ? await lookupMtgByName(inputPayload)
            : await lookupYugiohByName(inputPayload);

      if (result?.reason === 'rate_limited') rateLimited = true;
      if (result?.item) return result;
    }
    return { item: null, reason: rateLimited ? 'rate_limited' : 'not_found' };
  };

  // 1) Strict lookup with full payload (game + set + number + name)
  const strictResult = await runLookup(payload);
  if (strictResult?.item) return strictResult;

  // 2) Relaxed fallback: name-first lookup by clearing set/number constraints.
  const hasExtraConstraints =
    !!toText(payload?.setCode) || !!toText(payload?.setName) || !!toText(payload?.cardNumber);
  if (toText(payload?.name) && hasExtraConstraints) {
    const relaxedPayload = {
      ...payload,
      setCode: '',
      setName: '',
      cardNumber: '',
    };
    const relaxedResult = await runLookup(relaxedPayload);
    if (relaxedResult?.item) return relaxedResult;
    if (strictResult?.reason === 'rate_limited' || relaxedResult?.reason === 'rate_limited') {
      return { item: null, reason: 'rate_limited' };
    }
  }

  return strictResult;
}
