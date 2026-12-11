import api from './api';

export async function getAllFoods() {
  const response = await api.get('/api/foods/foods');
  return Array.isArray(response.data) ? response.data : [];
}

export async function searchFoodsByName(name) {
  const trimmed = name.trim();
  if (!trimmed) {
    return getAllFoods();
  }
  try {
    const response = await api.get(`/api/foods/foods/${encodeURIComponent(trimmed)}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    if (err.response?.status === 404) {
      return [];
    }
    throw err;
  }
}

export async function addNewFood(foodData) {
  const payload = {
    name: foodData.name,
    category: foodData.category,
    image: foodData.image,
    servingsSize: Number(foodData.servingsSize),
    servingUnit: foodData.servingUnit,
    calories: Number(foodData.calories),
    protein: Number(foodData.protein),
    carbs: Number(foodData.carbs),
    fats: Number(foodData.fats),
    fiber: Number(foodData.fiber),
    sugar: Number(foodData.sugar),
    saturatedFat: Number(foodData.saturatedFat),
    cholesterol: Number(foodData.cholesterol),
    sodium: Number(foodData.sodium),
    potassium: Number(foodData.potassium),
    vitaminC: Number(foodData.vitaminC),
    calcium: Number(foodData.calcium),
    iron: Number(foodData.iron),
    foodType: foodData.foodType,
  };

  const response = await api.post('/api/foods/addNewfood', payload);
  return response.data;
}

