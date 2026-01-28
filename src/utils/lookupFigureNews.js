// utils/lookupFigureNews.js
export async function lookupFigureNews() {
  try {
    // Örnek: AIPT Comics → Figür haberleri RSS feed
    const res = await fetch('https://aiptcomics.com/feed/');
    const txt = await res.text();

    // Basit RSS parser
    const items = [...txt.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
      const block = m[1];
      const getTag = (tag) => {
        const r = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i').exec(block);
        return r ? r[1] : '';
      };
      return {
        title: getTag('title'),
        link: getTag('link'),
        description: getTag('description'),
      };
    });

    return { ok: true, items };
  } catch (e) {
    console.error('lookupFigureNews error', e);
    return { ok: false, items: [] };
  }
}
