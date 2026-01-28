import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_SONGS = [
  { song: 'Enter Sandman', artist: 'Metallica', genre: 'Metal', language: 'en' },
  { song: 'Hurt', artist: 'Nine Inch Nails', genre: 'Industrial', language: 'en' },
  { song: 'Uprising', artist: 'Muse', genre: 'Rock', language: 'en' },
  { song: 'Knights of Cydonia', artist: 'Muse', genre: 'Rock', language: 'en' },
  { song: 'The Pretender', artist: 'Foo Fighters', genre: 'Rock', language: 'en' },
  { song: 'Seven Nation Army', artist: 'The White Stripes', genre: 'Rock', language: 'en' },
  { song: 'Do I Wanna Know?', artist: 'Arctic Monkeys', genre: 'Rock', language: 'en' },
  { song: 'Radioactive', artist: 'Imagine Dragons', genre: 'Rock', language: 'en' },
];

function hashString(input) {
  let hash = 0;
  const text = String(input || '');
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickFromPool(pool, count, seed) {
  const picked = [];
  const used = new Set();
  let state = seed || 1;
  while (picked.length < count && used.size < pool.length) {
    state = (state * 9301 + 49297) % 233280;
    const idx = state % pool.length;
    if (!used.has(idx)) {
      used.add(idx);
      picked.push(pool[idx]);
    }
  }
  return picked;
}

async function fetchItunesTrack(song, artist) {
  try {
    const query = artist ? `${song} ${artist}` : song;
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=1`
    );
    const data = await res.json();
    const item = data?.results?.[0];
    return {
      song,
      artist,
      image: item?.artworkUrl100 || item?.artworkUrl60 || '',
      url: item?.trackViewUrl || '',
    };
  } catch {
    return { song, artist, image: '', url: '' };
  }
}

export async function getSmartMusicSuggestions(comic) {
  try {
    const seed = hashString(`${comic?.title || ''}|${comic?.author || ''}|${comic?.year || ''}`);
    const picks = pickFromPool(BASE_SONGS, 3, seed);

    const songs = picks.map((s) => ({
      song: s.song,
      artist: s.artist,
      genre: s.genre,
      language: s.language,
    }));

    const tracks = [];
    for (const s of picks) {
      tracks.push(await fetchItunesTrack(s.song, s.artist));
    }

    const raw = await AsyncStorage.getItem('musicHistory');
    const prevHistory = raw ? JSON.parse(raw) : [];
    const newHistory = [...prevHistory, ...songs].slice(-50);
    await AsyncStorage.setItem('musicHistory', JSON.stringify(newHistory));

    return { songs, tracks };
  } catch (err) {
    console.error('[music] smart suggestions failed:', err);
    return { songs: [], tracks: [] };
  }
}
