import { useAppStore } from '../../store';

/**
 * Global app state için hook
 */
export const useApp = () => {
  const collectionType = useAppStore((state) => state.collectionType);
  const view = useAppStore((state) => state.view);
  const locked = useAppStore((state) => state.locked);
  const hydrated = useAppStore((state) => state.hydrated);

  const setCollectionType = useAppStore((state) => state.setCollectionType);
  const setView = useAppStore((state) => state.setView);
  const setLocked = useAppStore((state) => state.setLocked);

  return {
    collectionType,
    view,
    locked,
    hydrated,
    setCollectionType,
    setView,
    setLocked,
  };
};

/**
 * Menu state için hook
 */
export const useMenu = () => {
  const menuOpen = useAppStore((state) => state.menuOpen);
  const menuPage = useAppStore((state) => state.menuPage);
  const searchOpen = useAppStore((state) => state.searchOpen);

  const setMenuOpen = useAppStore((state) => state.setMenuOpen);
  const setMenuPage = useAppStore((state) => state.setMenuPage);
  const setSearchOpen = useAppStore((state) => state.setSearchOpen);

  return {
    menuOpen,
    menuPage,
    searchOpen,
    setMenuOpen,
    setMenuPage,
    setSearchOpen,
  };
};

/**
 * Gallery viewer için hook
 */
export const useGallery = () => {
  const galleryOpen = useAppStore((state) => state.galleryOpen);
  const galleryIndex = useAppStore((state) => state.galleryIndex);
  const galleryImages = useAppStore((state) => state.galleryImages);

  const openGallery = useAppStore((state) => state.openGallery);
  const closeGallery = useAppStore((state) => state.closeGallery);
  const setGalleryIndex = useAppStore((state) => state.setGalleryIndex);

  return {
    galleryOpen,
    galleryIndex,
    galleryImages,
    openGallery,
    closeGallery,
    setGalleryIndex,
  };
};

/**
 * Settings için hook
 */
export const useSettings = () => {
  const showComicRecommendations = useAppStore((state) => state.showComicRecommendations);
  const showFigureRecommendations = useAppStore((state) => state.showFigureRecommendations);
  const showModelCarRecommendations = useAppStore((state) => state.showModelCarRecommendations);
  const pinHash = useAppStore((state) => state.pinHash);
  const pageSkin = useAppStore((state) => state.pageSkin);

  const setShowComicRecommendations = useAppStore((state) => state.setShowComicRecommendations);
  const setShowFigureRecommendations = useAppStore((state) => state.setShowFigureRecommendations);
  const setShowModelCarRecommendations = useAppStore(
    (state) => state.setShowModelCarRecommendations
  );
  const setPinHash = useAppStore((state) => state.setPinHash);
  const setPageSkin = useAppStore((state) => state.setPageSkin);

  return {
    showComicRecommendations,
    showFigureRecommendations,
    showModelCarRecommendations,
    pinHash,
    pageSkin,
    setShowComicRecommendations,
    setShowFigureRecommendations,
    setShowModelCarRecommendations,
    setPinHash,
    setPageSkin,
  };
};

/**
 * Currency/FX için hook
 */
export const useCurrency = () => {
  const fx = useAppStore((state) => state.fx);
  const displayCcy = useAppStore((state) => state.displayCcy);
  const fxUpdatedAt = useAppStore((state) => state.fxUpdatedAt);
  const fxProvider = useAppStore((state) => state.fxProvider);

  const setFx = useAppStore((state) => state.setFx);
  const setDisplayCcy = useAppStore((state) => state.setDisplayCcy);
  const setFxUpdatedAt = useAppStore((state) => state.setFxUpdatedAt);
  const setFxProvider = useAppStore((state) => state.setFxProvider);

  return {
    fx,
    displayCcy,
    fxUpdatedAt,
    fxProvider,
    setFx,
    setDisplayCcy,
    setFxUpdatedAt,
    setFxProvider,
  };
};

/**
 * News için hook
 */
export const useNews = () => {
  const newsEnabled = useAppStore((state) => state.newsEnabled);
  const figNewsEnabled = useAppStore((state) => state.figNewsEnabled);
  const modelCarsNewsEnabled = useAppStore((state) => state.modelCarsNewsEnabled);
  const newsAutoTR = useAppStore((state) => state.newsAutoTR);
  const newsTRCache = useAppStore((state) => state.newsTRCache);

  const setNewsEnabled = useAppStore((state) => state.setNewsEnabled);
  const setFigNewsEnabled = useAppStore((state) => state.setFigNewsEnabled);
  const setModelCarsNewsEnabled = useAppStore((state) => state.setModelCarsNewsEnabled);
  const setNewsAutoTR = useAppStore((state) => state.setNewsAutoTR);
  const cacheTranslation = useAppStore((state) => state.cacheTranslation);

  return {
    newsEnabled,
    figNewsEnabled,
    modelCarsNewsEnabled,
    newsAutoTR,
    newsTRCache,
    setNewsEnabled,
    setFigNewsEnabled,
    setModelCarsNewsEnabled,
    setNewsAutoTR,
    cacheTranslation,
  };
};

/**
 * Wishlist için hook
 */
export const useWishlist = () => {
  const wishlist = useAppStore((state) => state.wishlist);
  const editingWish = useAppStore((state) => state.editingWish);

  const addWish = useAppStore((state) => state.addWish);
  const updateWish = useAppStore((state) => state.updateWish);
  const deleteWish = useAppStore((state) => state.deleteWish);
  const setEditingWish = useAppStore((state) => state.setEditingWish);

  return {
    wishlist,
    editingWish,
    addWish,
    updateWish,
    deleteWish,
    setEditingWish,
  };
};

/**
 * Snapshots için hook
 */
export const useSnapshots = () => {
  const snapshots = useAppStore((state) => state.snapshots);
  const addSnapshot = useAppStore((state) => state.addSnapshot);
  const deleteSnapshot = useAppStore((state) => state.deleteSnapshot);

  return {
    snapshots,
    addSnapshot,
    deleteSnapshot,
  };
};
