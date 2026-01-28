import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLibraryAds, getRecommendationAdOnce } from '../services/newsAds';

export function useSponsoredAds({
  showRecommendations,
  view,
  collectionType,
  viewModeComics,
  viewModeFigures,
  viewModeModelCars,
}) {
  const [sponsoredRecommendation, setSponsoredRecommendation] = useState(null);
  const sponsoredRecommendationShownRef = useRef(false);

  useEffect(() => {
    let active = true;
    if (!showRecommendations || sponsoredRecommendationShownRef.current) return () => {};

    (async () => {
      try {
        const ad = await getRecommendationAdOnce();
        if (!active) return;
        if (ad) setSponsoredRecommendation(ad);
      } catch {
        // no-op: keep recommendations without sponsored item
      }
    })();

    return () => {
      active = false;
    };
  }, [showRecommendations]);

  const dismissSponsoredRecommendation = useCallback(() => {
    sponsoredRecommendationShownRef.current = true;
    setSponsoredRecommendation(null);
  }, []);

  const showLibraryAdComics =
    view === 'library' && collectionType === 'comics' && viewModeComics === 'list';
  const showLibraryAdFigures =
    view === 'figures_home' && collectionType === 'figures' && viewModeFigures === 'list';
  const showLibraryAdModelCars =
    view === 'modelcars_home' && collectionType === 'modelcars' && viewModeModelCars === 'list';

  const showLibraryAdAny = useMemo(
    () => showLibraryAdComics || showLibraryAdFigures || showLibraryAdModelCars,
    [showLibraryAdComics, showLibraryAdFigures, showLibraryAdModelCars]
  );

  const [libraryAd, setLibraryAd] = useState(null);
  useEffect(() => {
    let active = true;
    if (!showLibraryAdAny) return () => {};
    (async () => {
      try {
        const ads = await getLibraryAds();
        const ad = Array.isArray(ads) ? ads[0] : null;
        if (!active) return;
        setLibraryAd(ad);
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, [showLibraryAdAny]);

  return {
    sponsoredRecommendation,
    dismissSponsoredRecommendation,
    libraryAd,
    showLibraryAdComics,
    showLibraryAdFigures,
    showLibraryAdModelCars,
  };
}

export default useSponsoredAds;
