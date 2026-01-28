function hasText(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function hasNumberText(v) {
  return hasText(String(v || '').trim());
}

function arrLen(v) {
  return Array.isArray(v) ? v.filter(Boolean).length : 0;
}

export function getBaseXp(category) {
  switch (category) {
    case 'comics':
      return 8;
    case 'figures':
      return 9;
    case 'modelcars':
      return 8;
    default:
      return 8;
  }
}

export function getCategoryMultiplier(category) {
  switch (category) {
    case 'comics':
      return 1.0;
    case 'figures':
      return 1.2;
    case 'modelcars':
      return 1.1;
    default:
      return 1.0;
  }
}

export function computeDetailPoints(category, item) {
  const it = item && typeof item === 'object' ? item : {};
  let points = 0;

  if (arrLen(it.images) >= 1 || hasText(it.image)) points += 2;
  if (Array.isArray(it.tags) && it.tags.filter(Boolean).length >= 3) points += 1;
  if (hasText(it.info)) points += 1;
  if (hasText(it.notes)) points += 1;
  if (hasNumberText(it.rating)) points += 1;

  const addIf = (cond) => {
    if (cond) points += 1;
  };

  if (category === 'comics') {
    addIf(hasText(it.seriesName));
    addIf(hasNumberText(it.issueNumber));
    addIf(hasNumberText(it.year));
    addIf(hasText(it.publisher));
    addIf(hasText(it.format));
    addIf(hasText(it.condition));
    addIf(hasText(it.readStatus));
  } else if (category === 'figures') {
    addIf(hasText(it.brand));
    addIf(hasText(it.scale));
    addIf(hasText(it.category));
    addIf(hasText(it.material));
    addIf(hasNumberText(it.year));
    addIf(hasText(it.condition));
    addIf(hasText(it.boxState));
    addIf(hasText(it.accessoryState));
  } else if (category === 'modelcars') {
    addIf(hasText(it.brand));
    addIf(hasText(it.line));
    addIf(hasText(it.series));
    addIf(hasText(it.scale));
    addIf(hasText(it.category));
    addIf(hasText(it.material));
    addIf(hasText(it.color));
    addIf(hasNumberText(it.year));
    addIf(hasText(it.condition));
    addIf(hasText(it.cardState));
  }

  return points;
}

export function detailTierFromPoints(points) {
  const p = Math.max(0, Number(points || 0));
  if (p <= 2) return 0;
  if (p <= 5) return 1;
  if (p <= 9) return 2;
  return 3;
}

export function detailMultiplierFromTier(tier) {
  const t = Math.max(0, Math.min(3, Number(tier || 0)));
  if (t === 1) return 1.3;
  if (t === 2) return 1.6;
  if (t === 3) return 2.0;
  return 1.0;
}

function xpForTier({ category, tier }) {
  const base = getBaseXp(category);
  const catMult = getCategoryMultiplier(category);
  const detailMult = detailMultiplierFromTier(tier);
  return Math.max(0, Math.round(base * catMult * detailMult));
}

export function computeXpDeltaForUpsert({ category, prevItem, nextItem, milestones }) {
  const ms = milestones && typeof milestones === 'object' ? milestones : {};

  const prevHasPhoto = !!(arrLen(prevItem?.images) >= 1 || hasText(prevItem?.image));
  const nextHasPhoto = !!(arrLen(nextItem?.images) >= 1 || hasText(nextItem?.image));
  const photoFirst = !ms.firstPhoto && !prevHasPhoto && nextHasPhoto;

  const prevHasGrade = hasNumberText(prevItem?.grade);
  const nextHasGrade = hasNumberText(nextItem?.grade);
  const gradeFirst = !ms.firstGrade && !prevHasGrade && nextHasGrade;

  const prevPts = prevItem ? computeDetailPoints(category, prevItem) : 0;
  const nextPts = nextItem ? computeDetailPoints(category, nextItem) : 0;
  const prevTier = prevItem ? detailTierFromPoints(prevPts) : 0;
  const nextTier = nextItem ? detailTierFromPoints(nextPts) : 0;

  const legacyBonusAwarded = Math.max(0, Number(ms.detailBonusAwarded || 0));
  const legacyTierFromBonus =
    legacyBonusAwarded >= 15
      ? 3
      : legacyBonusAwarded >= 10
        ? 3
        : legacyBonusAwarded >= 6
          ? 2
          : legacyBonusAwarded >= 3
            ? 1
            : 0;

  const prevAwardedTier = Math.max(
    0,
    Math.min(
      3,
      Number(ms.detailTierAwarded ?? ms.detailBonusTierAwarded ?? legacyTierFromBonus ?? 0)
    )
  );
  const effectivePrevTier = Math.max(prevTier, prevAwardedTier);

  const isCreate = !ms.created && !prevItem;
  const xpFromCreate = isCreate ? xpForTier({ category, tier: nextTier }) : 0;

  // Detail upgrade XP is paid only when crossing tiers (anti-spam by design).
  const xpFromTierUpgrade =
    !isCreate && nextTier > effectivePrevTier
      ? Math.max(
          0,
          xpForTier({ category, tier: nextTier }) - xpForTier({ category, tier: effectivePrevTier })
        )
      : 0;

  // Small, one-time bonuses for meaningful actions (kept low; tier system is the main source).
  const xpFromPhoto = photoFirst ? 2 : 0;
  const xpFromGrade = gradeFirst ? 4 : 0;

  const totalXp = xpFromCreate + xpFromTierUpgrade + xpFromPhoto + xpFromGrade;
  const nextMilestones = {
    ...ms,
    created: ms.created || isCreate || !!prevItem,
    firstPhoto: ms.firstPhoto || photoFirst || nextHasPhoto,
    firstGrade: ms.firstGrade || gradeFirst || nextHasGrade,
    detailTierAwarded: Math.max(prevAwardedTier, nextTier),
  };

  return { totalXp, masteryXp: totalXp, nextMilestones };
}
