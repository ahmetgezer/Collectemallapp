/**
 * League of Comic Geeks Service
 * Fetches Western comic releases directly from LOCG website
 */

import { getWeekDateRange } from './comicReleaseService';

const WESTERN_PUBLISHERS = [
  'marvel',
  'dc',
  'image',
  'dark horse',
  'idw',
  'valiant',
  'boom',
  'dynamite',
  'oni',
  'aftershock',
  'avatar',
  'vault',
  'mad cave',
  'skybound',
  'red shift',
  'source point',
  'fantagraphics',
  'first comics',
  'albatross',
  'lion forge',
];

/**
 * Fetch League of Comic Geeks for weekly comic releases
 * Returns an array of comic releases for the specified week
 */
export const getWeeklyReleasesFromLOCG = async (weekString) => {
  try {
    console.log(`📚 Fetching from League of Comic Geeks...`);

    const [year, week] = weekString.split('-W').map(Number);
    const { start } = getWeekDateRange(year, week);
    const dateStr = start.toISOString().split('T')[0];

    const url = `https://leagueofcomicgeeks.com/comics/new_comics/${dateStr}`;
    console.log(`🌐 LOCG URL: ${url}`);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      console.log(`⚠️ LOCG HTTP ${response.status}, trying fallback...`);
      return null; // Signal to use fallback
    }

    const html = await response.text();
    const comics = parseComicsFromHTML(html);

    console.log(`✅ LOCG: Found ${comics.length} comics`);
    return comics;
  } catch (error) {
    console.error('❌ LOCG error:', error.message);
    return null;
  }
};

/**
 * Parse HTML from League of Comic Geeks website
 */
const parseComicsFromHTML = (html) => {
  try {
    const comics = [];

    // LOCG uses divs with class "card" or similar for comics
    // Look for links and comic titles

    // Pattern: <a href="...">Comic Title #123</a>
    const linkRegex = /<a[^>]*href="\/comics\/series\/[^"]*"[^>]*>([^<]+)<\/a>/gi;

    let match;
    const seen = new Set();

    // Extract all comic links
    while ((match = linkRegex.exec(html)) && comics.length < 200) {
      const title = match[1].trim();

      // Skip duplicates and invalid entries
      if (seen.has(title) || title.length < 2 || title.length > 150) continue;
      seen.add(title);

      // Parse title to separate series name and issue number
      const [seriesName, issueNum] = parseComicTitle(title);

      // Filter by publisher if we can detect it
      if (isWesternPublisher(seriesName)) {
        comics.push({
          id: `locg-${comics.length}`,
          seriesId: `locg-${seriesName}`,
          seriesName,
          issueNumber: parseInt(issueNum) || 0,
          coverDate: new Date().toISOString().split('T')[0],
          releaseDate: new Date().toISOString().split('T')[0],
          coverUrl: null,
          image: null,
          name: title,
          source: 'LOCG',
        });
      }
    }

    return comics;
  } catch (error) {
    console.error('❌ HTML parse error:', error.message);
    return [];
  }
};

/**
 * Parse comic title to extract series name and issue number
 */
const parseComicTitle = (title) => {
  // Pattern: "Series Name #123" or "Series Name 456"
  const match = title.match(/^(.+?)\s*#?(\d+)?(?:\s|$)/);

  if (match) {
    return [match[1].trim(), match[2] || '0'];
  }

  return [title, '0'];
};

/**
 * Check if a series name indicates a Western publisher
 */
const isWesternPublisher = (seriesName) => {
  const lower = (seriesName || '').toLowerCase();

  // Whitelist: known Western publishers
  return WESTERN_PUBLISHERS.some((pub) => lower.includes(pub));
};
