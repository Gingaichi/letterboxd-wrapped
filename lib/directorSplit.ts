export type DirectorBucket = "male" | "female" | "split" | "unknown";

const MEN_JOKES = [
  "You've apparently decided male directors have nothing left to contribute to cinema.",
  "Male directors made some films this year. You were kind enough to acknowledge their existence.",
  "You're giving male directors a chance. A small one, but a chance.",
  "A healthy balance, assuming your idea of balance is still under construction.",
  "Look at you, embracing cinematic diversity.",
  "The boys are getting a little too comfortable in your watchlist.",
  "You've been letting male directors have the aux cord all year.",
  "Apparently, cinema begins and ends with male directors behind a camera.",
  "Female directors would like a word. You've been avoiding their calls.",
  "You've watched an entire year of cinema and somehow managed to avoid female directors. Impressive, in the worst way.",
  "Not a single female director behind the camera. Your watchlist has a gender imbalance crisis.",
];

const WOMEN_JOKES = [
  "This slate is a locker room, are you scared of female directors or something?",
  "You're aware female directors make films. That's a promising start.",
  "A little more Agnès Varda wouldn't hurt you.",
  "You're slowly discovering that female directors have been making cinema this entire time.",
  "You're approaching cinematic enlightenment.",
  "You've been giving female directors the camera this year. We love to see it.",
  "You've clearly found your people behind the camera.",
  "Male directors are starting to feel like a niche interest.",
  "You've practically established a female-led film festival.",
  "The male directors are going to have to start booking appointments.",
  "Not a single male director behind the camera. You've achieved cinematic matriarchy.",
];

function jokeAt(jokes: string[], pct: number): string {
  if (pct >= 100) return jokes[10];
  if (pct <= 10) return jokes[0];
  return jokes[Math.ceil((pct - 10) / 10)];
}

export function bucketFromGenders(genders: Array<number | null | undefined>): DirectorBucket {
  const known = new Set<number>();
  for (const gender of genders) {
    if (gender === 1 || gender === 2) known.add(gender);
  }
  if (known.has(1) && known.has(2)) return "split";
  if (known.has(2)) return "male";
  if (known.has(1)) return "female";
  return "unknown";
}

export interface DirectorSplit {
  male: number;
  female: number;
  split: number;
  unknown: number;
  menPct: number;
  womenPct: number;
  caption: string;
}

export function summarizeDirectorSplit(buckets: DirectorBucket[]): DirectorSplit {
  const male = buckets.filter((bucket) => bucket === "male").length;
  const female = buckets.filter((bucket) => bucket === "female").length;
  const split = buckets.filter((bucket) => bucket === "split").length;
  const unknown = buckets.filter((bucket) => bucket === "unknown").length;
  const known = male + female + split;
  const menPct = known === 0 ? 0 : Math.round((male / known) * 100);
  const womenPct = known === 0 ? 0 : Math.round((female / known) * 100);

  return {
    male,
    female,
    split,
    unknown,
    menPct,
    womenPct,
    caption: captionFor(menPct, womenPct, known),
  };
}

export function captionFor(menPct: number, womenPct: number, known: number): string {
  if (known === 0) return "No director genders turned up. Your taste remains unclassified.";
  if (menPct === 0 && womenPct === 0) return MEN_JOKES[4];
  if (menPct >= womenPct) return jokeAt(MEN_JOKES, menPct);
  return jokeAt(WOMEN_JOKES, womenPct);
}
