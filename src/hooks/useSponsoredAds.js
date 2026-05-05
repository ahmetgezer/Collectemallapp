import { useCallback, useEffect, useMemo, useState } from 'react';
import { getLibraryAds, getRecommendationAds } from '../services/newsAds';

export function useSponsoredAds({
  showRecommendations,
  view,
  collectionType,
  viewModeComics,
  viewModeFigures,
  viewModeModelCars,
  viewModeManga,
  viewModeCards,
  adsSuppressed = false,
}) {
  const [sponsoredRecommendation, setSponsoredRecommendation] = useState(null);
  useEffect(() => {
    let active = true;
    if (!showRecommendations || adsSuppressed) {
      setSponsoredRecommendation(null);
      return () => {};
    }

    (async () => {
      try {
        const ads = await getRecommendationAds(collectionType);
        const ad = Array.isArray(ads) ? ads[0] : null;
        if (!active) return;
        if (ad) setSponsoredRecommendation(ad);
      } catch {
        // no-op: keep recommendations without sponsored item
      }
    })();

    return () => {
      active = false;
    };
  }, [showRecommendations, collectionType, adsSuppressed]);

  const dismissSponsoredRecommendation = useCallback(() => {
    setSponsoredRecommendation(null);
  }, []);

  const showLibraryAdComics =
    view === 'library' && collectionType === 'comics' && viewModeComics === 'list';
  const showLibraryAdFigures =
    view === 'figures_home' && collectionType === 'figures' && viewModeFigures === 'list';
  const showLibraryAdModelCars =
    view === 'modelcars_home' && collectionType === 'modelcars' && viewModeModelCars === 'list';
  const showLibraryAdManga =
    view === 'manga_home' && collectionType === 'manga' && viewModeManga === 'list';
  const showLibraryAdCards =
    view === 'cards_home' && collectionType === 'cards' && viewModeCards === 'list';

  const showLibraryAdAny = useMemo(
    () =>
      showLibraryAdComics ||
      showLibraryAdFigures ||
      showLibraryAdModelCars ||
      showLibraryAdManga ||
      showLibraryAdCards,
    [
      showLibraryAdComics,
      showLibraryAdFigures,
      showLibraryAdModelCars,
      showLibraryAdManga,
      showLibraryAdCards,
    ]
  );

  const [libraryAd, setLibraryAd] = useState(null);
  useEffect(() => {
    let active = true;
    if (!showLibraryAdAny || adsSuppressed) {
      setLibraryAd(null);
      return () => {};
    }
    (async () => {
      try {
        const ads = await getLibraryAds(collectionType);
        const ad = Array.isArray(ads) ? ads[0] : null;
        if (!active) return;
        setLibraryAd(ad);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [showLibraryAdAny, collectionType, adsSuppressed]);

  return {
    sponsoredRecommendation,
    dismissSponsoredRecommendation,
    libraryAd,
    showLibraryAdComics,
    showLibraryAdFigures,
    showLibraryAdModelCars,
    showLibraryAdManga,
    showLibraryAdCards,
  };
}

export default useSponsoredAds;
