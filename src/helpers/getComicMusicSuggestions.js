import { getMusicRecommendation, getQuickMusicSuggestion } from '../utils/musicRecommendations';

const itunesTrackCache = new Map();

async function fetchItunesTrack(track) {
  if (!track?.title) return track;
  const key = `${track.title}|${track.artist || ''}`.toLowerCase();
  if (itunesTrackCache.has(key)) {
    return { ...track, ...itunesTrackCache.get(key) };
  }

  try {
    const query = track.artist ? `${track.title} ${track.artist}` : track.title;
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=1`
    );
    const data = await res.json();
    const item = data?.results?.[0];
    const enriched = {
      image: item?.artworkUrl100 || item?.artworkUrl60 || '',
      itunes: item?.trackViewUrl || track.itunes || '',
    };
    itunesTrackCache.set(key, enriched);
    return { ...track, ...enriched };
  } catch (e) {
    return track;
  }
}

export async function getComicMusicSuggestions(comic) {
  try {
    const baseComic = comic || {};
    let data = null;
    try {
      data = await getMusicRecommendation(baseComic);
    } catch {
      data = null;
    }

    if (!data) {
      data = getQuickMusicSuggestion(baseComic);
    }

    const theme = data?.theme || '';
    const description = data?.description || '';
    const tracks = Array.isArray(data?.tracks) ? data.tracks : [];
    let enrichedTracks = tracks.map((track) => ({
      title: track.title || '',
      artist: track.artist || '',
      album: track.album || '',
      year: track.year || '',
      reason: track.reason || '',
      spotify: track.spotifyUrl || '',
      youtube: track.youtubeUrl || '',
      itunes: track.itunes || '',
      image: track.image || track.cover || '',
    }));

    if (enrichedTracks.some((track) => !track.image)) {
      const updates = [];
      for (const track of enrichedTracks) {
        updates.push(fetchItunesTrack(track));
      }
      enrichedTracks = await Promise.all(updates);
    }

    return {
      theme,
      description,
      tracks: enrichedTracks,
    };
  } catch (e) {
    return { theme: '', description: '', tracks: [] };
  }
}
