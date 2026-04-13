import { useAppStore } from './slices/appSlice';
import { useCardsStore } from './slices/cardsSlice';
import { useComicsStore } from './slices/comicsSlice';
import { useFiguresStore } from './slices/figuresSlice';
import { useFiltersStore } from './slices/filtersSlice';
import { useGradingStore } from './slices/gradingSlice';
import { useMangaStore } from './slices/mangaSlice';
import { useModelCarsStore } from './slices/modelCarsSlice';

export {
  useAppStore,
  useCardsStore,
  useComicsStore,
  useFiguresStore,
  useFiltersStore,
  useGradingStore,
  useMangaStore,
  useModelCarsStore,
};

export const hydrateAllStores = async () => {
  await Promise.all([
    useAppStore.getState().hydrate(),
    useCardsStore.getState().hydrate(),
    useComicsStore.getState().hydrate(),
    useFiguresStore.getState().hydrate(),
    useMangaStore.getState().hydrate(),
    useModelCarsStore.getState().hydrate(),
    useGradingStore.getState().hydrate?.(),
  ]);

  if (typeof window !== 'undefined') {
    window.__ZUSTAND_STORE_CHECK = () => {
      const isSoftDeleted = (item) => {
        const deletedAt = Number(item?.deletedAt || 0);
        return Number.isFinite(deletedAt) && deletedAt > 0;
      };

      const comicsAll = useComicsStore.getState().collection;
      const cardsAll = useCardsStore.getState().cards;
      const figuresAll = useFiguresStore.getState().figures;
      const mangaAll = useMangaStore.getState().manga;
      const carsAll = useModelCarsStore.getState().modelCars;

      const comicsCount = comicsAll.filter((it) => !isSoftDeleted(it)).length;
      const cardsCount = cardsAll.filter((it) => !isSoftDeleted(it)).length;
      const figuresCount = figuresAll.filter((it) => !isSoftDeleted(it)).length;
      const mangaCount = mangaAll.filter((it) => !isSoftDeleted(it)).length;
      const carsCount = carsAll.filter((it) => !isSoftDeleted(it)).length;
      const gradedCount = Object.keys(useGradingStore.getState().gradedItems || {}).length;
      console.log('[store] Comics:', comicsCount, `(total: ${comicsAll.length})`);
      console.log('[store] Cards:', cardsCount, `(total: ${cardsAll.length})`);
      console.log('[store] Figures:', figuresCount, `(total: ${figuresAll.length})`);
      console.log('[store] Manga:', mangaCount, `(total: ${mangaAll.length})`);
      console.log('[store] Model Cars:', carsCount, `(total: ${carsAll.length})`);
      console.log('[store] Graded:', gradedCount);
      return {
        comics: comicsCount,
        comicsTotal: comicsAll.length,
        comicsDeleted: Math.max(0, comicsAll.length - comicsCount),
        cards: cardsCount,
        cardsTotal: cardsAll.length,
        cardsDeleted: Math.max(0, cardsAll.length - cardsCount),
        figures: figuresCount,
        figuresTotal: figuresAll.length,
        figuresDeleted: Math.max(0, figuresAll.length - figuresCount),
        manga: mangaCount,
        mangaTotal: mangaAll.length,
        mangaDeleted: Math.max(0, mangaAll.length - mangaCount),
        cars: carsCount,
        carsTotal: carsAll.length,
        carsDeleted: Math.max(0, carsAll.length - carsCount),
        graded: gradedCount,
      };
    };
  }

  const app = useAppStore.getState();
  if (!app.uiReady) {
    useAppStore.getState().setUiReady(true);
  }
};
