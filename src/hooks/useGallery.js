import { useState, useCallback } from 'react';
import i18n from '../i18n';
import { resizeImage } from '../utils/image';
import { alertImportant } from '../utils/alertStrategy';

export function useGallery(initial = [], limit = 10) {
  const [images, setImages] = useState(Array.isArray(initial) ? initial : []);
  const [cover, setCover] = useState(images[0] || '');
  const [viewerIndex, setViewerIndex] = useState(null); // number | null

  const addImage = useCallback(
    async (uri) => {
      if (!uri) return;
      setImages((prev) => {
        if (prev.length >= limit) {
          alertImportant(i18n.t('gallery.limit.title'), i18n.t('gallery.limit.body', { limit }));
          return prev;
        }
        return [...prev, uri];
      });
      if (!cover) setCover(uri);
    },
    [limit, cover]
  );

  // Çoklu eklemede önce ham URI'leri ekleyip arka planda yeniden boyutlandır
  const addImages = useCallback(
    async (uris = []) => {
      if (!Array.isArray(uris) || !uris.length) return;
      let toProcess = [];
      setImages((prev) => {
        const room = limit - prev.length;
        if (room <= 0) {
          alertImportant(i18n.t('gallery.limit.title'), i18n.t('gallery.limit.body', { limit }));
          return prev;
        }
        const slice = uris.slice(0, room);
        toProcess = slice;
        const next = [...prev, ...slice];
        if (!cover && next[0]) setCover(next[0]);
        return next;
      });
      // Arka plan yeniden boyutlandırma (sıralı, gerekirse paralel optimize edilebilir)
      for (const original of toProcess) {
        try {
          const resized = await resizeImage(original);
          if (resized && resized !== original) {
            setImages((prev) => prev.map((x) => (x === original ? resized : x)));
          }
        } catch (_) {
          // Sessiz geç
        }
      }
    },
    [limit, cover]
  );

  const reorderImages = useCallback(
    (from, to) => {
      if (from === to) return;
      setImages((prev) => {
        if (from < 0 || to < 0 || from >= prev.length || to >= prev.length) return prev;
        const arr = [...prev];
        const [item] = arr.splice(from, 1);
        arr.splice(to, 0, item);
        // Kapak mantığı: her zaman ilk görsel kapak olsun
        if (arr[0] && arr[0] !== cover) setCover(arr[0]);
        return arr;
      });
    },
    [cover]
  );

  const removeImage = useCallback(
    (index) => {
      setImages((prev) => {
        const next = prev.filter((_, i) => i !== index);
        if (cover === prev[index]) setCover(next[0] || '');
        return next;
      });
    },
    [cover]
  );

  const setCoverImage = useCallback((uri) => setCover(uri), []);
  const openViewer = useCallback((i) => setViewerIndex(i), []);
  const closeViewer = useCallback(() => setViewerIndex(null), []);
  const hasViewer = viewerIndex != null;

  return {
    images,
    cover,
    addImage: async (u) => addImage(await resizeImage(u)),
    addImages,
    removeImage,
    setCoverImage,
    openViewer,
    closeViewer,
    viewerIndex,
    hasViewer,
    reorderImages,
  };
}
