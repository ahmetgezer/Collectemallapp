import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n';
const t = (...args) => (typeof i18n?.t === 'function' ? i18n.t(...args) : String(args[0]));
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system';

const GOOGLE_VISION_API_KEY =
  Constants?.expoConfig?.extra?.GOOGLE_VISION_API_KEY || process.env.GOOGLE_VISION_API_KEY || '';
const VISION_BASE_URL = 'https://vision.googleapis.com/v1/images:annotate';

export const analyzeCoverImage = async (imageUri, base64Content) => {
  try {
    if (!GOOGLE_VISION_API_KEY) {
      throw new Error('Google Vision API key missing');
    }

    const base64Image =
      base64Content ||
      (await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      }));

    const response = await fetch(`${VISION_BASE_URL}?key=${GOOGLE_VISION_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            image: {
              content: base64Image,
            },
            features: [
              {
                type: 'TEXT_DETECTION',
                maxResults: 10,
              },
              {
                type: 'LABEL_DETECTION',
                maxResults: 10,
              },
              {
                type: 'OBJECT_LOCALIZATION',
                maxResults: 5,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Vision API error (${response.status}): ${errText?.slice(0, 100)}`);
    }

    const data = await response.json();
    const result = data.responses?.[0];

    return {
      text: extractText(result.textAnnotations),
      labels: extractLabels(result.labelAnnotations),
      objects: extractObjects(result.localizedObjectAnnotations),
      rawResponse: result,
    };
  } catch (error) {
    console.error('Cover analysis error:', error);
    throw error;
  }
};

const extractText = (textAnnotations) => {
  if (!textAnnotations || textAnnotations.length === 0) return '';
  return textAnnotations[0].description || '';
};

const extractLabels = (labelAnnotations) => {
  if (!labelAnnotations) return [];
  return labelAnnotations.map((label) => ({
    name: label.description,
    confidence: label.score,
  }));
};

const extractObjects = (objectAnnotations) => {
  if (!objectAnnotations) return [];
  return objectAnnotations.map((obj) => ({
    name: obj.name,
    confidence: obj.score,
  }));
};

export const searchComicByCovers = async (recognitionResult) => {
  try {
    const { text, labels } = recognitionResult;

    console.log('🎨 searchComicByCovers started (using OpenLibrary API)');
    console.log('📝 Extracted text preview:', text?.substring(0, 100) || '(empty)');
    console.log('🏷️ Labels detected:', labels?.length || 0);

    const keywords = extractKeywords(text, labels);
    console.log('🔑 Final keywords for search:', keywords);

    // Eğer keywords boşsa, fallback olarak tüm labels'ı kullan
    let finalKeywords = keywords;
    if (finalKeywords.length === 0) {
      console.log('⚠️ No keywords from OCR, trying labels as fallback');
      finalKeywords = (labels || [])
        .filter((l) => l.confidence > 0.5)
        .slice(0, 3)
        .map((l) => l.name);
      console.log('📌 Fallback keywords from labels:', finalKeywords);
    }

    // Hâlâ boşsa, boş keyword ile generic comics ara
    if (finalKeywords.length === 0) {
      console.log('⚠️ No keywords at all - will search with "comics" as fallback');
      finalKeywords = ['comics'];
    }

    // Önce OpenLibrary'yi dene
    let matches = await searchOpenLibrary(finalKeywords);
    console.log(`✅ OpenLibrary search complete - found ${matches.length} matches`);

    // OpenLibrary başarısız olursa ComicVine'ı dene
    if (matches.length === 0) {
      console.log("🔄 OpenLibrary didn't return results, trying ComicVine API...");
      matches = await searchComicVine(finalKeywords);
      console.log(`✅ ComicVine search complete - found ${matches.length} matches`);
    }

    console.log(`✅ searchComicByCovers complete - found ${matches.length} matches`);
    return matches;
  } catch (error) {
    console.error('❌ Comic search error:', error);
    // Hata durumunda boş array dön (hata throw etme)
    return [];
  }
};

const extractKeywords = (text, labels) => {
  const keywords = [];
  const commonWords = new Set([
    'the',
    'a',
    'an',
    'and',
    'or',
    'but',
    'in',
    'on',
    'at',
    'to',
    'for',
    'of',
    'with',
    'by',
    'from',
    'up',
    'about',
    'into',
    'through',
    'during',
    'issue',
    'number',
    'vol',
    'volume',
    'comic',
    'comics',
    'marvel',
    'dc',
    'dc comics',
    'dark horse',
    'darkhorse',
    'present',
    'exclusive',
  ]);

  // Known creators to filter out
  const knownCreators = [
    'SCOTT SNYDER',
    'JEFF LEMIRE',
    'JAMES TYNION',
    'JORGE JIMENEZ',
    'DOUG MAHNKE',
    'YANICK PAQUETTE',
    'BRYAN HITCH',
    'HOWARD PORTER',
    'STJEPAN SEJIC',
    'JOSHUA WILLIAMSON',
  ];
  const creatorPatterns =
    /(?:written|art|story|pencils|inks|colors|letters|by|writer|artist|cover|variant)/i;

  if (text) {
    console.log('📋 RAW OCR TEXT (first 500 chars):', text.substring(0, 500));
    let processedText = text;

    // OCR hatalarını düzelt
    const ocr_fixes = {
      RESISTINGE: 'RESISTANCE',
      SINC: 'RESISTANCE',
      SING: 'RESISTANCE',
      BATMA: 'BATMAN',
      BATMANI: 'BATMAN',
      METL: 'METAL',
      MTAL: 'METAL',
      METAS: 'METAL',
      META: 'METAL',
      FATMAN: 'BATMAN',
    };

    for (const [wrong, correct] of Object.entries(ocr_fixes)) {
      const regex = new RegExp(`\\b${wrong}\\b`, 'gi');
      if (regex.test(processedText)) {
        console.log(`  🔧 OCR fix: "${wrong}" → "${correct}"`);
        processedText = processedText.replace(regex, correct);
      }
    }

    const allLines = processedText
      .split('\n')
      .filter((l) => l.trim())
      .map((l) => l.trim());
    console.log('📄 All OCR lines before filtering:', allLines);

    const lines = allLines
      .filter((l) => {
        const lower = l.toLowerCase();
        if (l.length < 2) return false; // Çok kısa
        if (commonWords.has(lower)) return false; // "the", "and" vb.
        if (/^\d+$/.test(l)) return false; // Sadece rakam

        // Filter out known creator names
        if (knownCreators.some((creator) => l.toUpperCase().includes(creator))) {
          console.log(`  ⏭️  Skipping creator name: "${l}"`);
          return false;
        }

        // Filter out creator credits (written by, art by, vb.)
        if (creatorPatterns.test(l)) {
          console.log(`  ⏭️  Skipping creator line: "${l}"`);
          return false;
        }

        // ÇOĞU ŞEYI TUTUYORUZ - sadece açık credits'i atıyoruz
        // Başlık olabilir, başlığın parçası olabilir, vb.
        return true;
      })
      // Prefer shorter, punchier lines (likely titles)
      .sort((a, b) => {
        // Bonus for all-caps (often titles)
        const aIsAllCaps = a === a.toUpperCase() && /[A-Z]/.test(a);
        const bIsAllCaps = b === b.toUpperCase() && /[A-Z]/.test(b);

        if (aIsAllCaps && !bIsAllCaps) return -1;
        if (!aIsAllCaps && bIsAllCaps) return 1;

        // Prefer 2-3 word titles over long lists
        const aWordCount = a.split(/\s+/).length;
        const bWordCount = b.split(/\s+/).length;

        if (aWordCount >= 2 && aWordCount <= 3 && bWordCount > 3) return -1;
        if (aWordCount > 3 && bWordCount >= 2 && bWordCount <= 3) return 1;

        // Otherwise prefer moderate length (not too short, not too long)
        const aLen = Math.abs(a.length - 12);
        const bLen = Math.abs(b.length - 12);
        return aLen - bLen;
      })
      .slice(0, 5);

    console.log('📄 OCR lines after filtering:', lines.length, 'lines');
    lines.forEach((l, i) => console.log(`  [${i}] "${l}"`));
    keywords.push(...lines);
  }

  if (labels) {
    const highConfLabels = labels
      .filter((l) => l.confidence > 0.6)
      .filter((l) => l.name.length > 3 && !commonWords.has(l.name.toLowerCase()))
      .slice(0, 2);

    console.log(
      '🏷️ High-confidence labels:',
      highConfLabels.map((l) => `${l.name} (${(l.confidence * 100).toFixed(0)}%)`)
    );
    highConfLabels.forEach((l) => keywords.push(l.name));
  }

  // Special-case common title combos we see in OCR (e.g., Dark Nights Metal)
  // ÖNEMLI: Sadece OCR text'inden çıkan kelimeleri değerlendir
  const upperText = (text || '').toUpperCase();

  // DARK NIGHTS için: sadece "DARK NIGHTS" varsa ara (Google Books'ta daha generic arama daha iyi)
  const hasDarkNights = upperText.includes('DARK NIGHTS');

  if (hasDarkNights) {
    // Sadece "DARK NIGHTS" ile ara - Google Books diğer varyantları da bulur
    keywords.unshift('DARK NIGHTS');
    console.log('  🎯 Special case: DARK NIGHTS detected (will find Metal, Resistance, etc.)');
  }

  // SON OF THE DEMON için: sadece bu bölüm OCR'da açık görünmüyorsa ekleme
  const hasSonOfDemon =
    upperText.includes('SON OF THE DEMON') ||
    upperText.includes('SON OF THE DEMON'.substring(0, 10));
  if (hasSonOfDemon) {
    keywords.unshift('SON OF THE DEMON');
    console.log('  🎯 Special case: SON OF THE DEMON detected');
  }

  const unique = [...new Set(keywords)];

  // Eğer special case varsa (DARK NIGHTS vb.), sadece onu kullan
  const specialCases = unique.filter(
    (k) => k.includes('DARK NIGHTS') || k.includes('SON OF THE DEMON')
  );

  if (specialCases.length > 0) {
    console.log('📌 Using special case keywords:', specialCases);
    return specialCases;
  }

  // Special case yoksa, normal keywords'ü filtrele ve kullan
  let final = unique.filter((k) => {
    // Çok kısa veya saçma şeyler
    if (k.length < 3) return false;
    // Tekil generic labels
    if (['Fictional character', 'Publication', 'Hero'].includes(k)) return false;
    return true;
  });

  // Hâlâ boşsa, OCR text'inin ilk satırını kullan (en üstteki yazı genellikle başlık)
  if (final.length === 0 && text) {
    console.log('⚠️ No keywords after filtering, using first line of OCR text');
    const firstLine = text.split('\n').find((line) => line.trim().length > 3);
    if (firstLine) {
      final = [firstLine.trim()];
      console.log('📌 Using OCR first line as fallback:', final);
    }
  }

  // Hâlâ boşsa, tüm keywords'ü kullan
  if (final.length === 0) {
    console.log('⚠️ Still no keywords, using ALL keywords as last resort');
    final = unique.slice(0, 10);
  }

  console.log('📌 Final extracted keywords:', final);
  return final;
};

// OpenLibrary API - NO KEY REQUIRED!
const searchOpenLibrary = async (keywords) => {
  try {
    console.log('🔎 searchOpenLibrary called with keywords:', keywords);

    const allResults = [];
    let totalFetched = 0;

    for (const keyword of keywords) {
      await new Promise((resolve) => setTimeout(resolve, 300));

      // OpenLibrary Search API
      const searchQuery = encodeURIComponent(keyword);
      const url = `https://openlibrary.org/search.json?q=${searchQuery}&subject=comics&limit=15`;

      console.log(`🔍 Searching OpenLibrary for keyword: "${keyword}"`);

      try {
        const response = await fetch(url);
        console.log(`📊 Response status: ${response.status}`);

        if (!response.ok) {
          console.log(`⚠️ Bad response (${response.status}), skipping keyword: ${keyword}`);
          continue;
        }

        const data = await response.json();
        console.log(`📦 OpenLibrary results for "${keyword}":`, data.docs?.length || 0, 'items');
        totalFetched += data.docs?.length || 0;

        if (data.docs && data.docs.length > 0) {
          console.log('📋 First 3 OpenLibrary results:');
          data.docs.slice(0, 3).forEach((doc, idx) => {
            const title = doc.title || t('common.noTitle');
            const authors = doc.author_name?.join(', ') || t('common.unknown');
            console.log(`  ${idx + 1}. "${title}" by ${authors}`);
          });

          const filtered = data.docs
            .filter((doc) => {
              const title = (doc.title || '').toLowerCase();
              const keywordLower = keyword.toLowerCase();
              return title.includes(keywordLower);
            })
            .map((doc) => {
              const coverId = doc.cover_i;
              const coverUrl = coverId
                ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
                : '';

              return {
                id: doc.key || `ol-${Math.random()}`,
                name: doc.title || 'Unknown Title',
                title: doc.subtitle || doc.title || '',
                seriesName: doc.title || '',
                issueNumber: '',
                authors: doc.author_name || [],
                publisher: doc.publisher?.[0] || 'Unknown',
                coverUrl: coverUrl,
                image: coverUrl,
                publishedDate: doc.first_publish_year ? `${doc.first_publish_year}` : '',
                description: '',
                pageCount: 0,
                isbn: doc.isbn?.[0] || '',
                categories: doc.subject?.slice(0, 3) || [],
                relevance: calculateRelevanceForBooks(keyword, { title: doc.title }),
              };
            });

          console.log(`✅ Kept ${filtered.length} OpenLibrary results for "${keyword}"`);
          allResults.push(...filtered);
        }
      } catch (keywordError) {
        console.error(`❌ Error processing keyword "${keyword}":`, keywordError.message);
        continue;
      }
    }

    console.log(`📊 Summary: Fetched ${totalFetched} total OpenLibrary results`);

    // Hiç sonuç yoksa, daha geniş arama yap
    if (allResults.length === 0 && keywords.length > 0) {
      console.log('🔄 No results with subject:comics filter. Trying broader search...');

      const keyword = keywords[0];
      const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(keyword)}&limit=10`;

      try {
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          if (data.docs && data.docs.length > 0) {
            console.log(`✅ Broader search found ${data.docs.length} items`);
            const broadResults = data.docs.slice(0, 5).map((doc) => {
              const coverId = doc.cover_i;
              const coverUrl = coverId
                ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
                : '';

              return {
                id: doc.key || `ol-${Math.random()}`,
                name: doc.title || 'Unknown Title',
                title: doc.subtitle || doc.title || '',
                authors: doc.author_name || [],
                publisher: doc.publisher?.[0] || 'Unknown',
                coverUrl: coverUrl,
                image: coverUrl,
                publishedDate: doc.first_publish_year ? `${doc.first_publish_year}` : '',
                relevance: calculateRelevanceForBooks(keyword, { title: doc.title }) - 10,
              };
            });
            allResults.push(...broadResults);
          }
        }
      } catch (err) {
        console.error('Broader search error:', err.message);
      }
    }

    const uniqueResults = Array.from(new Map(allResults.map((r) => [r.id, r])).values())
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 5);

    console.log(`🎯 Final result count: ${uniqueResults.length} unique items`);
    if (uniqueResults.length > 0) {
      console.log('🏆 Top 5 results:');
      uniqueResults.forEach((r, idx) => {
        const authors = Array.isArray(r.authors) ? r.authors.join(', ') : 'Unknown';
        console.log(`  ${idx + 1}. "${r.name}" by ${authors} [Score: ${r.relevance}]`);
      });
    } else {
      console.log('⚠️ NO RESULTS from OpenLibrary. Try different keywords.');
    }

    return uniqueResults;
  } catch (error) {
    console.error('❌ OpenLibrary search error:', error);
    return [];
  }
};

const searchGoogleBooks = async (keywords) => {
  try {
    console.log('🔎 searchOpenLibrary called with keywords:', keywords);

    const allResults = [];
    let totalFetched = 0;

    // Helper: OpenLibrary için keyword match kontrolü
    const matchesKeywordForBooks = (item, keyword) => {
      const kwTokens = keyword
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 3);
      if (kwTokens.length === 0) return true;

      const title = (item.title || '').toLowerCase();
      const authorName = (item.author_name || []).join(' ').toLowerCase();

      return kwTokens.some((t) => title.includes(t) || authorName.includes(t));
    };

    for (const keyword of keywords) {
      await new Promise((resolve) => setTimeout(resolve, 500));

      // OpenLibrary Search API - NO KEY REQUIRED!
      const searchQuery = encodeURIComponent(keyword);
      const url = `https://openlibrary.org/search.json?q=${searchQuery}&subject=comics&limit=15`;

      console.log(`🔍 Searching OpenLibrary for keyword: "${keyword}"`);
      console.log(`📡 Search URL: /search.json?q=${searchQuery}&subject=comics`);

      try {
        const response = await fetch(url, {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'celapp/1.0 (React Native)',
          },
        });

        console.log(`📊 Response status: ${response.status}`);

        if (!response.ok) {
          console.log(`⚠️ Bad response (${response.status}), skipping keyword: ${keyword}`);
          continue;
        }

        const responseText = await response.text();
        console.log(`Response text length: ${responseText.length} chars`);

        if (!responseText.trim().startsWith('{')) {
          console.error(
            `❌ Response is not JSON for "${keyword}". First 200 chars:`,
            responseText.substring(0, 200)
          );
          continue;
        }

        const data = JSON.parse(responseText);
        console.log(`📦 Google Books results for "${keyword}":`, data.items?.length || 0, 'items');
        totalFetched += data.items?.length || 0;

        if (data.error) {
          console.warn(`⚠️ API error for "${keyword}":`, data.error.message);
          continue;
        }

        if (data.items && data.items.length > 0) {
          console.log('📋 First 3 Google Books results:');
          data.items.slice(0, 3).forEach((item, idx) => {
            const title = item.volumeInfo?.title || t('common.noTitle');
            const authors = item.volumeInfo?.authors?.join(', ') || t('common.unknown');
            const publisher = item.volumeInfo?.publisher || t('common.unknown');
            console.log(`  ${idx + 1}. "${title}" by ${authors} (${publisher})`);
          });

          const filtered = data.items
            .filter((item) => {
              const title = (item.volumeInfo?.title || '').toLowerCase();
              const subtitle = (item.volumeInfo?.subtitle || '').toLowerCase();
              const keywordLower = keyword.toLowerCase();

              // Daha esnek eşleştirme: title VEYA subtitle keyword içermeli
              // "DARK NIGHTS" → "Dark Nights: Metal", "Dark Nights: The Resistance" hepsini bul
              const titleMatch = title.includes(keywordLower);
              const subtitleMatch = subtitle.includes(keywordLower);
              const tokenMatch = matchesKeywordForBooks(item, keyword);

              const ok = titleMatch || subtitleMatch || tokenMatch;
              if (!ok) {
                console.log(`  ⏭️  Skipping (no match): ${item.volumeInfo?.title}`);
              }
              return ok;
            })
            .map((item) => {
              const volumeInfo = item.volumeInfo || {};
              const imageLinks = volumeInfo.imageLinks || {};

              return {
                id: item.id,
                name: volumeInfo.title || 'Unknown Title',
                title: volumeInfo.subtitle || volumeInfo.title || '',
                seriesName: volumeInfo.title || '',
                issueNumber: volumeInfo.subtitle || '',
                authors: volumeInfo.authors || [],
                publisher: volumeInfo.publisher || 'Unknown',
                coverUrl:
                  imageLinks.thumbnail?.replace('http:', 'https:') ||
                  imageLinks.smallThumbnail?.replace('http:', 'https:') ||
                  '',
                image: imageLinks.thumbnail?.replace('http:', 'https:') || '',
                publishedDate: volumeInfo.publishedDate || '',
                description: volumeInfo.description || '',
                pageCount: volumeInfo.pageCount || 0,
                categories: volumeInfo.categories || [],
                relevance: calculateRelevanceForBooks(keyword, item),
              };
            });

          console.log(`✅ Kept ${filtered.length} Google Books results for "${keyword}"`);
          allResults.push(...filtered);
        } else {
          console.log(`⚠️ No results from Comic Vine API for "${keyword}"`);
        }
      } catch (keywordError) {
        console.error(`❌ Error processing keyword "${keyword}":`, keywordError.message);
        continue;
      }
    }

    console.log(`📊 Summary: Fetched ${totalFetched} total Google Books results`);

    // Hiç sonuç yoksa, daha geniş arama yap (subject:comics olmadan)
    if (allResults.length === 0 && keywords.length > 0) {
      console.log('🔄 No results with subject:comics filter. Trying broader search...');

      for (const keyword of keywords.slice(0, 1)) {
        // İlk keyword ile dene
        const broadQuery = `intitle:${encodeURIComponent(keyword)}`;
        const url = `https://www.googleapis.com/books/v1/volumes?q=${broadQuery}&key=${apiKey}&maxResults=10&printType=books`;

        try {
          const response = await fetch(url, {
            headers: {
              Accept: 'application/json',
            },
          });

          if (response.ok) {
            const responseText = await response.text();
            if (responseText.trim().startsWith('{')) {
              const data = JSON.parse(responseText);
              if (data.items && data.items.length > 0) {
                console.log(`✅ Broader search found ${data.items.length} items for "${keyword}"`);
                const broadResults = data.items.map((item) => {
                  const volumeInfo = item.volumeInfo || {};
                  const imageLinks = volumeInfo.imageLinks || {};

                  return {
                    id: item.id,
                    name: volumeInfo.title || 'Unknown Title',
                    title: volumeInfo.subtitle || volumeInfo.title || '',
                    seriesName: volumeInfo.title || '',
                    issueNumber: volumeInfo.subtitle || '',
                    authors: volumeInfo.authors || [],
                    publisher: volumeInfo.publisher || 'Unknown',
                    coverUrl:
                      imageLinks.thumbnail?.replace('http:', 'https:') ||
                      imageLinks.smallThumbnail?.replace('http:', 'https:') ||
                      '',
                    image: imageLinks.thumbnail?.replace('http:', 'https:') || '',
                    publishedDate: volumeInfo.publishedDate || '',
                    description: volumeInfo.description || '',
                    pageCount: volumeInfo.pageCount || 0,
                    categories: volumeInfo.categories || [],
                    relevance: calculateRelevanceForBooks(keyword, item) - 10, // Hafif ceza
                  };
                });
                allResults.push(...broadResults.slice(0, 5));
              }
            }
          }
        } catch (err) {
          console.error('Broader search error:', err.message);
        }
      }
    }

    const uniqueResults = Array.from(new Map(allResults.map((r) => [r.id, r])).values())
      .sort((a, b) => b.relevance - a.relevance)
      .slice(0, 5); // İlk 5 sonucu göster

    console.log(`🎯 Final result count: ${uniqueResults.length} unique items`);
    if (uniqueResults.length > 0) {
      console.log('🏆 Top 5 results:');
      uniqueResults.forEach((r, idx) => {
        const authors = Array.isArray(r.authors) ? r.authors.join(', ') : 'Unknown';
        console.log(
          `  ${idx + 1}. "${r.name}" by ${authors} (${r.publisher}) [Score: ${r.relevance}]`
        );
      });
    } else {
      console.log('⚠️ NO RESULTS from Google Books. Try different keywords.');
    }

    return uniqueResults;
  } catch (error) {
    console.error('❌ Google Books search error:', error);
    return [];
  }
};

// OpenLibrary ve Google Books için relevance scoring
const calculateRelevanceForBooks = (keyword, item) => {
  let score = 0;

  // OpenLibrary format: {title: "..."} veya Google Books format: {volumeInfo: {...}}
  const title = (item.title || item.volumeInfo?.title || '').toLowerCase();
  const subtitle = (item.subtitle || item.volumeInfo?.subtitle || '').toLowerCase();
  const keywordLower = keyword.toLowerCase();

  // Normalize (noktalama işaretlerini kaldır)
  const normalizedTitle = title
    .replace(/[:\-,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const normalizedKeyword = keywordLower
    .replace(/[:\-,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Tam eşleşme
  if (normalizedTitle === normalizedKeyword) {
    score += 100000;
  } else if (normalizedTitle.startsWith(normalizedKeyword)) {
    score += 50000;
  } else if (normalizedTitle.includes(normalizedKeyword)) {
    score += 10000;
  } else {
    score += 100;
  }

  // Categories/subject bonus
  const categories = item.volumeInfo?.categories || item.categories || [];
  if (categories.some((cat) => cat.toLowerCase().includes('comic'))) {
    score += 5000;
  }

  // Koleksiyonları penalize et
  if (title.includes('omnibus') || title.includes('deluxe') || subtitle.includes('omnibus')) {
    score = Math.floor(score * 0.2);
  }

  return score;
};

// Eski ComicVine calculateRelevance - artık kullanılmıyor ama uyumluluk için bırakıldı
const calculateRelevance = (keyword, item) => {
  let score = 0;
  const seriesName = (item.volume?.name || '').toLowerCase();
  const issueName = (item.name || '').toLowerCase();
  const keywordLower = keyword.toLowerCase();

  const normalizedSeries = seriesName
    .replace(/[:\-,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const normalizedKeyword = keywordLower
    .replace(/[:\-,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (normalizedSeries === normalizedKeyword) {
    score += 100000;
  } else if (normalizedSeries.startsWith(normalizedKeyword)) {
    score += 50000;
  } else if (normalizedSeries.includes(normalizedKeyword)) {
    score += 10000;
  } else {
    score += 100;
  }

  if (
    seriesName.includes('omnibus') ||
    seriesName.includes('deluxe') ||
    seriesName.includes('director') ||
    issueName.includes('omnibus') ||
    issueName.includes('deluxe')
  ) {
    score = Math.floor(score * 0.1);
  }

  if (
    keywordLower.includes('metal') &&
    !keywordLower.includes('death') &&
    seriesName.includes('death metal')
  ) {
    score = Math.floor(score * 0.1);
  }

  return score;
};

export const cacheRecognitionResult = async (imageUri, recognitionResult) => {
  try {
    const cacheKey = `cover-recognition-${Date.now()}`;
    await AsyncStorage.setItem(
      cacheKey,
      JSON.stringify({
        imageUri,
        result: recognitionResult,
        timestamp: Date.now(),
      })
    );
    return cacheKey;
  } catch (error) {
    console.error('Cache error:', error);
  }
};
