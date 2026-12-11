export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getPastDates(days = 7) {
  const result = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    result.push({
      iso: `${year}-${month}-${day}`,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      shortDate: `${day}/${month}`,
    });
  }
  return result;
}

export function getFoodServingSize(food) {
  const size = Number(food?.servingsSize ?? food?.servingSize);
  return size > 0 ? size : 100;
}

export function matchesTrackDate(track, isoDate) {
  if (!track || !isoDate) return false;
  const [year, month, day] = isoDate.split('-').map(Number);

  if (typeof track.date === 'string') {
    const dmy = `${day}/${month}/${year}`;
    const paddedDmy = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    const mdy = `${month}/${day}/${year}`;
    const paddedMdy = `${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`;
    if (
      track.date === dmy ||
      track.date === paddedDmy ||
      track.date === mdy ||
      track.date === paddedMdy ||
      track.date === isoDate
    ) {
      return true;
    }
  }

  if (track.createdAt) {
    const created = new Date(track.createdAt);
    if (
      !Number.isNaN(created.getTime()) &&
      created.getFullYear() === year &&
      created.getMonth() + 1 === month &&
      created.getDate() === day
    ) {
      return true;
    }
  }

  return false;
}

export function calculateProportionalValue(value, servingSize, quantity) {
  const baseServing = Number(servingSize) || 100;
  const qty = Number(quantity) || 0;
  const num = Number(value) || 0;
  if (baseServing <= 0 || qty <= 0) return 0;
  return (num * qty) / baseServing;
}

export function resolveFoodForTrack(track, foodMap = {}) {
  if (!track) return null;
  if (track.foodId && typeof track.foodId === 'object') {
    return track.foodId;
  }
  if (typeof track.foodId === 'string' && foodMap[track.foodId]) {
    return foodMap[track.foodId];
  }
  return null;
}

export function calculateTrackNutrition(track, foodMap = {}) {
  const food = resolveFoodForTrack(track, foodMap);
  const quantity = Number(track?.quantity) || 0;

  if (!food) {
    return {
      food: null,
      quantity,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
    };
  }

  const base = getFoodServingSize(food);
  return {
    food,
    quantity,
    calories: calculateProportionalValue(food.calories, base, quantity),
    protein: calculateProportionalValue(food.protein, base, quantity),
    carbs: calculateProportionalValue(food.carbs, base, quantity),
    fats: calculateProportionalValue(food.fats, base, quantity),
    fiber: calculateProportionalValue(food.fiber, base, quantity),
    sugar: calculateProportionalValue(food.sugar, base, quantity),
  };
}

export function summarizeTracks(tracks = [], foodMap = {}) {
  return tracks.reduce(
    (acc, track) => {
      const item = calculateTrackNutrition(track, foodMap);
      acc.calories += item.calories;
      acc.protein += item.protein;
      acc.carbs += item.carbs;
      acc.fats += item.fats;
      acc.fiber += item.fiber;
      acc.sugar += item.sugar;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, sugar: 0 }
  );
}

export function roundNutrient(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round((Number(value) || 0) * factor) / factor;
}
