export function calculateStats(diary: any[]) {
  const totalFilms = diary.length;

  const ratings = diary
    .map((film) => parseFloat(film["Rating"]))
    .filter((r) => !isNaN(r));

  const averageRating =
    ratings.length > 0
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : 0;

  return {
    totalFilms,
    averageRating: averageRating.toFixed(2),
  };
}

export function getRatingsDistribution(diary: any[]) {
  const counts: Record<string, number> = {};

  diary.forEach((film) => {
    const rating = film["Rating"];
    if (!rating) return;

    counts[rating] = (counts[rating] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([rating, count]) => ({ rating, count }))
    .sort((a, b) => parseFloat(a.rating) - parseFloat(b.rating)); // sort ascending
}
