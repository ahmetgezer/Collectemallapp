// src/utils/musicRecommendations.js
// Offline-only, deterministic music suggestions (no secrets, ASCII-only text).

function hashString(input) {
  const str = String(input || '');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function withLinks(track) {
  const q = encodeURIComponent(`${track.title} ${track.artist}`.trim());
  return {
    ...track,
    spotifyUrl: `https://open.spotify.com/search/${q}`,
    youtubeUrl: `https://www.youtube.com/results?search_query=${q}`,
  };
}

function pickTracks(pool, count, seed) {
  const rnd = mulberry32(seed);
  const items = pool.map((t) => withLinks(t));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, count);
}

function seedFromComic(comic) {
  return hashString(
    [
      comic?.id,
      comic?.isbn,
      comic?.title,
      comic?.author,
      comic?.seriesName,
      comic?.issueNumber,
      comic?.year,
      comic?.category,
    ]
      .filter(Boolean)
      .join('|')
  );
}

const POOLS = {
  dark: {
    theme: 'Dark Atmosphere',
    description: 'Moody and intense tracks for darker stories.',
    tracks: [
      {
        title: 'Hurt',
        artist: 'Nine Inch Nails',
        album: 'The Downward Spiral',
        year: 1994,
        reason: 'Raw, tense mood.',
      },
      {
        title: 'Angel',
        artist: 'Massive Attack',
        album: 'Mezzanine',
        year: 1998,
        reason: 'Brooding, cinematic bass.',
      },
      {
        title: 'Teardrop',
        artist: 'Massive Attack',
        album: 'Mezzanine',
        year: 1998,
        reason: 'Haunting and layered.',
      },
      {
        title: 'Black',
        artist: 'Pearl Jam',
        album: 'Ten',
        year: 1991,
        reason: 'Heavy emotional weight.',
      },
      {
        title: 'Roads',
        artist: 'Portishead',
        album: 'Dummy',
        year: 1994,
        reason: 'Noir, intimate tone.',
      },
      {
        title: 'Closer',
        artist: 'Nine Inch Nails',
        album: 'The Downward Spiral',
        year: 1994,
        reason: 'Industrial tension.',
      },
      {
        title: 'Inertia Creeps',
        artist: 'Massive Attack',
        album: 'Mezzanine',
        year: 1998,
        reason: 'Dark, pulsing rhythm.',
      },
      {
        title: 'Paranoid Android',
        artist: 'Radiohead',
        album: 'OK Computer',
        year: 1997,
        reason: 'Unsettled and dramatic.',
      },
    ],
  },
  hero: {
    theme: 'Heroic Energy',
    description: 'High-energy tracks for action and heroes.',
    tracks: [
      {
        title: 'Uprising',
        artist: 'Muse',
        album: 'The Resistance',
        year: 2009,
        reason: 'Rebellious, driving beat.',
      },
      {
        title: 'Knights of Cydonia',
        artist: 'Muse',
        album: 'Black Holes and Revelations',
        year: 2006,
        reason: 'Epic momentum.',
      },
      {
        title: 'Radioactive',
        artist: 'Imagine Dragons',
        album: 'Night Visions',
        year: 2012,
        reason: 'Powerful, modern anthem.',
      },
      {
        title: 'Believer',
        artist: 'Imagine Dragons',
        album: 'Evolve',
        year: 2017,
        reason: 'Punchy motivation.',
      },
      {
        title: 'My Hero',
        artist: 'Foo Fighters',
        album: 'The Colour and the Shape',
        year: 1997,
        reason: 'Classic hero vibe.',
      },
      {
        title: 'The Pretender',
        artist: 'Foo Fighters',
        album: 'Echoes, Silence, Patience & Grace',
        year: 2007,
        reason: 'Fast and bold.',
      },
      {
        title: 'R U Mine?',
        artist: 'Arctic Monkeys',
        album: 'AM',
        year: 2013,
        reason: 'Confident, sharp riffs.',
      },
      {
        title: 'Thunderstruck',
        artist: 'AC/DC',
        album: 'The Razors Edge',
        year: 1990,
        reason: 'Pure adrenaline.',
      },
    ],
  },
  scifi: {
    theme: 'Futuristic Pulse',
    description: 'Electronic and cinematic tracks for sci-fi.',
    tracks: [
      {
        title: 'Propane Nightmares',
        artist: 'Pendulum',
        album: 'In Silico',
        year: 2008,
        reason: 'Fast, futuristic energy.',
      },
      {
        title: 'Watercolour',
        artist: 'Pendulum',
        album: 'Immersion',
        year: 2010,
        reason: 'Neon, high tempo.',
      },
      {
        title: 'D.V.N.O.',
        artist: 'Justice',
        album: 'Cross',
        year: 2007,
        reason: 'Mechanical groove.',
      },
      {
        title: 'Derezzed',
        artist: 'Daft Punk',
        album: 'TRON: Legacy',
        year: 2010,
        reason: 'Digital tension.',
      },
      {
        title: 'Midnight City',
        artist: 'M83',
        album: "Hurry Up, We're Dreaming",
        year: 2011,
        reason: 'Dreamy future vibe.',
      },
      {
        title: 'Ghosts N Stuff',
        artist: 'Deadmau5',
        album: 'For Lack of a Better Name',
        year: 2009,
        reason: 'Club-ready sci-fi feel.',
      },
      {
        title: 'Genesis',
        artist: 'Justice',
        album: 'Cross',
        year: 2007,
        reason: 'Crisp, robotic drive.',
      },
      {
        title: 'Clubbed to Death',
        artist: 'Rob Dougan',
        album: 'Furious Angels',
        year: 1997,
        reason: 'Cinematic noir.',
      },
    ],
  },
  fantasy: {
    theme: 'Mythic Journey',
    description: 'Epic and atmospheric tracks for fantasy.',
    tracks: [
      {
        title: 'The Ecstasy of Gold',
        artist: 'Ennio Morricone',
        album: 'The Good, the Bad and the Ugly',
        year: 1966,
        reason: 'Grand, sweeping energy.',
      },
      {
        title: 'Lux Aeterna',
        artist: 'Clint Mansell',
        album: 'Requiem for a Dream',
        year: 2000,
        reason: 'Intense, cinematic rise.',
      },
      {
        title: 'Time',
        artist: 'Hans Zimmer',
        album: 'Inception',
        year: 2010,
        reason: 'Slow, epic build.',
      },
      {
        title: 'Conquest of Paradise',
        artist: 'Vangelis',
        album: '1492: Conquest of Paradise',
        year: 1992,
        reason: 'Legendary scale.',
      },
      {
        title: 'Mountains',
        artist: 'Hans Zimmer',
        album: 'Interstellar',
        year: 2014,
        reason: 'Wide, emotional arcs.',
      },
      {
        title: 'Now We Are Free',
        artist: 'Hans Zimmer',
        album: 'Gladiator',
        year: 2000,
        reason: 'Heroic resolve.',
      },
      {
        title: 'Sons of Odin',
        artist: 'Manowar',
        album: 'Gods of War',
        year: 2007,
        reason: 'Mythic metal power.',
      },
      {
        title: 'The Poet and the Pendulum',
        artist: 'Nightwish',
        album: 'Dark Passion Play',
        year: 2007,
        reason: 'Symphonic intensity.',
      },
    ],
  },
  mystery: {
    theme: 'Noir Mystery',
    description: 'Smooth and tense tracks for mystery stories.',
    tracks: [
      {
        title: 'Glory Box',
        artist: 'Portishead',
        album: 'Dummy',
        year: 1994,
        reason: 'Smoky noir mood.',
      },
      {
        title: 'Intro',
        artist: 'The xx',
        album: 'xx',
        year: 2009,
        reason: 'Minimal, suspenseful.',
      },
      {
        title: 'The Man Who Sold the World',
        artist: 'David Bowie',
        album: 'The Man Who Sold the World',
        year: 1970,
        reason: 'Eerie and reflective.',
      },
      {
        title: 'Roygbiv',
        artist: 'Boards of Canada',
        album: 'Music Has the Right to Children',
        year: 1998,
        reason: 'Subtle, hypnotic.',
      },
      {
        title: 'In the Waiting Line',
        artist: 'Zero 7',
        album: 'Simple Things',
        year: 2001,
        reason: 'Calm, investigative mood.',
      },
      {
        title: 'Midnight',
        artist: 'Carpenter Brut',
        album: 'Trilogy',
        year: 2015,
        reason: 'Dark synth noir.',
      },
      {
        title: 'Fitzpleasure',
        artist: 'alt-J',
        album: 'An Awesome Wave',
        year: 2012,
        reason: 'Uneasy tension.',
      },
      {
        title: 'Karma Police',
        artist: 'Radiohead',
        album: 'OK Computer',
        year: 1997,
        reason: 'Brooding unease.',
      },
    ],
  },
  default: {
    theme: 'Curated Picks',
    description: 'A balanced mix with strong, well-known tracks.',
    tracks: [
      {
        title: 'Seven Nation Army',
        artist: 'The White Stripes',
        album: 'Elephant',
        year: 2003,
        reason: 'Iconic and bold.',
      },
      {
        title: 'Do I Wanna Know?',
        artist: 'Arctic Monkeys',
        album: 'AM',
        year: 2013,
        reason: 'Cool, steady energy.',
      },
      {
        title: 'Take Me Out',
        artist: 'Franz Ferdinand',
        album: 'Franz Ferdinand',
        year: 2004,
        reason: 'Upbeat, sharp guitars.',
      },
      {
        title: 'Mr. Brightside',
        artist: 'The Killers',
        album: 'Hot Fuss',
        year: 2004,
        reason: 'Big, memorable chorus.',
      },
      {
        title: 'Uprising',
        artist: 'Muse',
        album: 'The Resistance',
        year: 2009,
        reason: 'Punchy momentum.',
      },
      {
        title: 'Hysteria',
        artist: 'Muse',
        album: 'Absolution',
        year: 2003,
        reason: 'Fast and driving.',
      },
      {
        title: 'The Pretender',
        artist: 'Foo Fighters',
        album: 'Echoes, Silence, Patience & Grace',
        year: 2007,
        reason: 'High tempo rock.',
      },
      {
        title: 'Feel Good Inc.',
        artist: 'Gorillaz',
        album: 'Demon Days',
        year: 2005,
        reason: 'Catchy groove.',
      },
    ],
  },
};

function pickPool(comic) {
  const text = `${comic?.title || ''} ${comic?.category || ''} ${comic?.info || ''}`.toLowerCase();
  if (/dark|noir|horror|gothic|grim|death|vampire|hell/.test(text)) return POOLS.dark;
  if (/hero|superhero|action|battle|war|fight|avengers|justice|x-men/.test(text)) return POOLS.hero;
  if (/sci-fi|space|future|cyber|robot|alien|tech/.test(text)) return POOLS.scifi;
  if (/fantasy|magic|dragon|wizard|myth|legend/.test(text)) return POOLS.fantasy;
  if (/mystery|detective|crime|thriller|investigation/.test(text)) return POOLS.mystery;
  return POOLS.default;
}

export async function getMusicRecommendation(comic) {
  const seed = seedFromComic(comic);
  const pool = pickPool(comic);
  return {
    theme: pool.theme,
    description: pool.description,
    tracks: pickTracks(pool.tracks, 3, seed),
  };
}

export function getQuickMusicSuggestion(comic) {
  const seed = seedFromComic(comic);
  const pool = pickPool(comic);
  return {
    theme: pool.theme,
    description: pool.description,
    tracks: pickTracks(pool.tracks, 3, seed),
  };
}
