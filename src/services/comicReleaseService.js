// Comic Vine API Service (fallback for Release Calendar)
import Constants from 'expo-constants';

const getApiKey = () =>
  Constants?.expoConfig?.extra?.COMIC_VINE_API_KEY ||
  Constants?.manifest?.extra?.COMIC_VINE_API_KEY ||
  process.env.COMIC_VINE_API_KEY ||
  '';

/**
 * Get weekly comic releases from Comic Vine API
 */
export const getWeeklyReleases = async (weekString) => {
  try {
    console.log(`Fetching Comic Vine releases for ${weekString}`);

    const [year, week] = weekString.split('-W').map(Number);

    // Expand date range by +/- 2 weeks to increase chances of finding items
    const { start: baseStart, end: baseEnd } = getWeekDateRange(year, week);
    const start = new Date(baseStart);
    start.setDate(start.getDate() - 14);
    const end = new Date(baseEnd);
    end.setDate(end.getDate() + 14);

    const startString = start.toISOString().split('T')[0];
    const endString = end.toISOString().split('T')[0];

    const apiKey = getApiKey();
    if (!apiKey || apiKey.length < 10) {
      console.warn('Comic Vine API key missing or invalid');
      return [];
    }

    const issuesUrl = `https://comicvine.gamespot.com/api/issues/?api_key=${apiKey}&format=json&filter=cover_date:${startString}|${endString}&field_list=id,name,issue_number,volume,cover_date,image&limit=100&sort=-cover_date`;

    const issuesResponse = await fetch(issuesUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!issuesResponse.ok) {
      console.warn(`Comic Vine issues API error ${issuesResponse.status}`);
      return [];
    }

    const issuesData = await issuesResponse.json();

    const releases = (issuesData.results || []).map((item) => ({
      id: `cv-${item.id}`,
      seriesId: `cv-${item.volume?.id}`,
      seriesName: item.volume?.name || item.name || 'Unknown',
      issueNumber: item.issue_number || 0,
      coverDate: item.cover_date,
      releaseDate: item.cover_date,
      coverUrl: item.image?.medium_url,
      image: item.image?.medium_url,
      name: item.name,
      publisherId: null,
      source: 'ComicVine',
    }));

    return releases;
  } catch (error) {
    console.error('Release fetch error:', error.message);
    return [];
  }
};

/**
 * Get week date range
 */
export const getWeekDateRange = (year, week) => {
  const jan1 = new Date(year, 0, 1);
  const jan1Day = jan1.getDay() || 7;
  const firstMonday = new Date(year, 0, 1 + ((8 - jan1Day) % 7));

  const start = new Date(firstMonday);
  start.setDate(firstMonday.getDate() + (week - 1) * 7);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return {
    start,
    end,
    startString: start.toISOString().split('T')[0],
    endString: end.toISOString().split('T')[0],
  };
};

/**
 * Get current week string
 */
export const getCurrentWeek = () => {
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((now - yearStart) / 86400000) + 1;
  const weekNum = Math.ceil((dayOfYear + yearStart.getDay()) / 7);
  return `${now.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;
};

/**
 * Format week label
 */
export const formatWeekLabel = (weekString) => {
  const [year, week] = String(weekString || '').split('-W');
  return `${week}. Hafta ${year}`;
};
