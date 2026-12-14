export interface Badge {
  id: string;
  name: string;
  description: string;
}

export interface CinephileStats {
  ratedCount: number;
  averageRating: number | null;
  fiveStarShare: number;
  harshShare: number;
  contrarianCount: number;
  contrarianDiff: number | null;
  uniqueFilms: number;
  rewatchShare: number;
  nightOwlShare: number | null;
  countries: number;
  completionist: boolean;
  arthouseShare: number;
  horrorCount: number;
  horrorShare: number;
  romanceCount: number;
  romanceShare: number;
  classicCount: number;
  classicShare: number;
  auteurShare: number;
  festivalCount: number;
  franchiseShare: number;
  animationShare: number;
  documentaryShare: number;
  oneHitShare: number;
  oscarShare: number;
  obscureShare: number;
  mainstreamShare: number;
  shortCount: number;
  sequelCount: number;
  foreignShare: number;
}

const BADGES: { id: string; name: string; description: string; earned: (stats: CinephileStats) => boolean }[] = [
  {
    id: "contrarian",
    name: "The Contrarian",
    description: "You refuse to let the general public think for you. Even when they might have a point.",
    earned: (stats) => stats.contrarianCount >= 20 && (stats.contrarianDiff ?? 0) >= 0.8,
  },
  {
    id: "generous",
    name: "The Generous Critic",
    description: "Apparently, every film you watch is a life-changing experience.",
    earned: (stats) => stats.ratedCount > 0 && (stats.averageRating ?? 0) >= 4,
  },
  {
    id: "ruthless",
    name: "The Ruthless Critic",
    description: "You don't watch movies. You conduct performance reviews.",
    earned: (stats) => stats.ratedCount >= 20 && (stats.averageRating ?? 5) <= 2.5,
  },
  {
    id: "fivestar",
    name: "Five-Star Merchant",
    description: "You hand out five stars like you're personally responsible for keeping cinema alive.",
    earned: (stats) => stats.ratedCount > 0 && stats.fiveStarShare >= 0.2,
  },
  {
    id: "hater",
    name: "The Hater",
    description: "You have a complicated relationship with the seventh art.",
    earned: (stats) => stats.ratedCount > 0 && stats.harshShare >= 0.2,
  },
  {
    id: "addict",
    name: "The Film Addict",
    description: "At this point, watching movies is less of a hobby and more of a full-time occupation.",
    earned: (stats) => stats.uniqueFilms >= 200,
  },
  {
    id: "repeater",
    name: "The Repeater",
    description: "You've seen thousands of films, yet somehow keep returning to the same 12.",
    earned: (stats) => stats.rewatchShare >= 0.2,
  },
  {
    id: "nightowl",
    name: "The Night Owl",
    description: "Sleep is temporary. Cinema is forever.",
    earned: (stats) => stats.nightOwlShare != null && stats.nightOwlShare >= 0.5,
  },
  {
    id: "completionist",
    name: "The Completionist",
    description: "You don't casually enjoy directors. You study them.",
    earned: (stats) => stats.completionist,
  },
  {
    id: "traveller",
    name: "The World Traveller",
    description: "Hollywood isn't the only place with a camera, apparently.",
    earned: (stats) => stats.countries >= 15,
  },
  {
    id: "snob",
    name: "The Arthouse Snob",
    description: "You've never met a three-hour black-and-white film you didn't want to defend.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.arthouseShare >= 0.4,
  },
  {
    id: "horror",
    name: "The Horror Fiend",
    description: "You consider a little psychological trauma a perfectly reasonable evening activity.",
    earned: (stats) => stats.horrorCount >= 20 && stats.horrorShare >= 0.35,
  },
  {
    id: "romantic",
    name: "The Hopeless Romantic",
    description: "You believe in love. Even when the characters absolutely shouldn't.",
    earned: (stats) => stats.romanceCount >= 15 && stats.romanceShare >= 0.3,
  },
  {
    id: "historian",
    name: "The Film Historian",
    description: "You seem to have a personal vendetta against modern cinema.",
    earned: (stats) => stats.classicCount >= 20 && stats.classicShare >= 0.3,
  },
  {
    id: "auteur",
    name: "The Auteur Enthusiast",
    description: "You don't watch films. You follow careers.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.auteurShare >= 0.5,
  },
  {
    id: "festival",
    name: "The Festival Darling",
    description: "You treat the festival circuit like a religious pilgrimage.",
    earned: (stats) => stats.festivalCount >= 10,
  },
  {
    id: "franchise",
    name: "The Franchise Merchant",
    description: "You like your cinema with a sequel, prequel and post-credit scene.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.franchiseShare >= 0.4,
  },
  {
    id: "animation",
    name: "The Animation Defender",
    description: "Animation is cinema. And you'll remind everyone.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.animationShare >= 0.3,
  },
  {
    id: "documentary",
    name: "The Documentary Detective",
    description: "Apparently, reality is more entertaining than fiction.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.documentaryShare >= 0.2,
  },
  {
    id: "onehit",
    name: "The One-Hit Wonder",
    description: "Commitment issues, but make it cinematic.",
    earned: (stats) => stats.oneHitShare >= 0.7,
  },
  {
    id: "oscar",
    name: "The Oscar Chaser",
    description: "You don't watch movies. You complete award-season homework.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.oscarShare >= 0.3,
  },
  {
    id: "obscure",
    name: "The Obscurity Collector",
    description: "Nobody knows what you're watching. Including you, probably.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.obscureShare >= 0.3,
  },
  {
    id: "mainstream",
    name: "The Mainstream Menace",
    description: "Independent cinema? Never heard of her.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.mainstreamShare >= 0.7,
  },
  {
    id: "short",
    name: "The Short Film Enthusiast",
    description: "Sometimes 15 minutes is all cinema needs.",
    earned: (stats) => stats.shortCount >= 20,
  },
  {
    id: "sequel",
    name: "The Sequel Survivor",
    description: "You keep giving franchises another chance.",
    earned: (stats) => stats.sequelCount >= 10,
  },
  {
    id: "international",
    name: "The International Menace",
    description: "Subtitles have never stopped greatness.",
    earned: (stats) => stats.uniqueFilms > 0 && stats.foreignShare >= 0.5,
  },
];

export function earnedBadges(stats: CinephileStats): Badge[] {
  return BADGES.filter((badge) => badge.earned(stats)).map(({ id, name, description }) => ({
    id,
    name,
    description,
  }));
}

export function pickCinephileBadge(stats: CinephileStats, random: () => number = Math.random): Badge | null {
  const earned = earnedBadges(stats);
  if (earned.length === 0) return null;
  const index = Math.min(earned.length - 1, Math.floor(random() * earned.length));
  return earned[index];
}

export function emptyCinephileStats(): CinephileStats {
  return {
    ratedCount: 0,
    averageRating: null,
    fiveStarShare: 0,
    harshShare: 0,
    contrarianCount: 0,
    contrarianDiff: null,
    uniqueFilms: 0,
    rewatchShare: 0,
    nightOwlShare: null,
    countries: 0,
    completionist: false,
    arthouseShare: 0,
    horrorCount: 0,
    horrorShare: 0,
    romanceCount: 0,
    romanceShare: 0,
    classicCount: 0,
    classicShare: 0,
    auteurShare: 0,
    festivalCount: 0,
    franchiseShare: 0,
    animationShare: 0,
    documentaryShare: 0,
    oneHitShare: 0,
    oscarShare: 0,
    obscureShare: 0,
    mainstreamShare: 0,
    shortCount: 0,
    sequelCount: 0,
    foreignShare: 0,
  };
}
