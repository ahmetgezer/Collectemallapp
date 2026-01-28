/**
 * Express Backend Server for Comic Releases
 * Uses Comic Vine API with aggressive Western comic filtering
 * Runs on port 3000
 */

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Comic Vine API Key
const COMIC_VINE_API_KEY = 'acaa6225255060a8d38ebec41366611c968543f6';

// Middleware
app.use(cors());
app.use(express.json());

console.log('ğŸš€ Starting Comic Releases Backend Server...');

/**
 * GET /api/releases/recent
 * Fetches recent comic releases from Comic Vine
 * Returns only newest releases (more reliable dates)
 */
app.get('/api/releases/recent', async (req, res) => {
  try {
    console.log(`ğŸ“š Fetching recent comic releases from Comic Vine...`);

    // Fetch newest issues (most recent are more reliable)
    const url = `https://comicvine.gamespot.com/api/issues/?api_key=${COMIC_VINE_API_KEY}&format=json&field_list=id,name,issue_number,volume,cover_date,image&limit=100&sort=-date_added`;

    const response = await fetch(url);
    if (!response.ok) {
      console.error(`âŒ Comic Vine API error: ${response.status}`);
      return res.status(500).json({ success: false, error: 'Comic Vine API error' });
    }

    const data = await response.json();
    console.log(`âœ… Retrieved ${data.results?.length || 0} recent issues from Comic Vine`);

    // Transform and return
    const releases = (data.results || []).map((item) => ({
      id: `cv-${item.id}`,
      title: item.name,
      series: item.volume?.name || item.name,
      issue: item.issue_number || null,
      publisher: item.volume?.publisher?.name || 'Unknown',
      coverDate: item.cover_date,
      image: item.image?.medium_url,
      url: `https://comicvine.gamespot.com/issue/${item.id}/`,
    }));

    res.json({
      success: true,
      count: releases.length,
      releases,
    });
  } catch (error) {
    console.error('âŒ Error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/releases/western
 * Fetches recent releases and filters for Western publishers only
 * Only returns comics from 2024 onwards
 */
app.get('/api/releases/western', async (req, res) => {
  try {
    console.log(`ğŸŒ Fetching Western comic releases...`);

    // Fetch newest issues
    const url = `https://comicvine.gamespot.com/api/issues/?api_key=${COMIC_VINE_API_KEY}&format=json&field_list=id,name,issue_number,volume,cover_date,image&limit=200&sort=-cover_date`;

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(500).json({ success: false, error: 'Comic Vine API error' });
    }

    const data = await response.json();
    const total = data.results?.length || 0;
    console.log(`ğŸ“š Total issues: ${total}`);

    // Filter releases
    const filtered = (data.results || [])
      .map((item) => ({
        id: `cv-${item.id}`,
        title: item.name,
        series: item.volume?.name || item.name,
        issue: item.issue_number || null,
        publisher: item.volume?.publisher?.name || 'Unknown',
        coverDate: item.cover_date,
        image: item.image?.medium_url,
        url: `https://comicvine.gamespot.com/issue/${item.id}/`,
      }))
      .filter((release) => {
        // Filter by date: Only 2024 and 2025
        if (!release.coverDate) return false;
        const year = parseInt(release.coverDate.substring(0, 4));
        if (year < 2024) return false;

        const lower = `${release.series} ${release.publisher}`.toLowerCase();

        // Keep Western publishers only
        const isWestern =
          lower.includes('marvel') ||
          lower.includes('dc') ||
          lower.includes('image') ||
          lower.includes('dark horse') ||
          lower.includes('idw') ||
          lower.includes('valiant') ||
          lower.includes('dynamite') ||
          lower.includes('oni press') ||
          lower.includes('boom') ||
          lower.includes('zenescope') ||
          lower.includes('aftershock') ||
          lower.includes('vertigo');

        return isWestern;
      });

    console.log(
      `âœ… Filtered to ${filtered.length} Western comics from 2024+ (removed ${total - filtered.length})`
    );

    res.json({
      success: true,
      count: filtered.length,
      totalFiltered: total - filtered.length,
      releases: filtered,
    });
  } catch (error) {
    console.error('âŒ Error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Comic Releases Backend',
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    service: 'Comic Releases Backend API',
    source: 'Comic Vine',
    endpoints: {
      health: '/api/health',
      recent: '/api/releases/recent',
      western: '/api/releases/western',
    },
  });
});

// Error handling
app.use((err, req, res, next) => {
  void next;
  console.error('âŒ Server error:', err);
  res.status(500).json({ success: false, error: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`âœ… Server running on http://localhost:${PORT}`);
  console.log(`ğŸ“š Endpoints:`);
  console.log(`   - GET /api/health`);
  console.log(`   - GET /api/releases/recent (all recent comics)`);
  console.log(`   - GET /api/releases/western (Western only)`);
  console.log(`ğŸ”„ Ready to serve comic releases!`);
});
