const lofcg = require('leagueofcomicgeeks');

// Test newComics without date filter
console.log('Testing League of Comic Geeks newComics (without date)...');

const options = {
  publishers: ['Marvel Comics', 'DC Comics', 'Image Comics'],
  limit: 10,
};

// Try without date - see what it returns
lofcg.newComics.get(options, (err, results) => {
  if (err) {
    console.error('❌ Error with callback:', err.message);

    // Try alternative: check if it returns a promise
    console.log('\nTrying promise-based approach...');
    Promise.resolve(lofcg.newComics.get(options))
      .then((res) => {
        console.log('✅ Promise result:', res ? res.length : 0, 'items');
        if (res && res.length > 0) {
          res.slice(0, 5).forEach((comic, i) => {
            console.log(`[${i + 1}]`, comic);
          });
        }
      })
      .catch((err2) => console.error('❌ Promise error:', err2.message));
  } else {
    console.log(`✅ Callback result: ${results ? results.length : 0} items`);
    if (results && results.length > 0) {
      results.slice(0, 5).forEach((comic, i) => {
        console.log(`[${i + 1}]`, {
          series: comic.series?.title,
          issue: comic.issueNumber,
          publisher: comic.publisher,
        });
      });
    }
  }
});
