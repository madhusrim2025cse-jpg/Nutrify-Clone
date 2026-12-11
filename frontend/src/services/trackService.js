import api from './api';

export async function addFoodTrack({ userId, foodId, quantity }) {
  const response = await api.post('/api/tracks/addfoodTrack', {
    userId,
    foodId,
    quantity: Number(quantity),
  });
  return response.data;
}

export async function getMyTracks(userId) {
  const response = await api.get(`/api/tracks/mytrack/${encodeURIComponent(userId)}`);
  return Array.isArray(response.data) ? response.data : [];
}

export async function getMyTracksByDate(userId, date) {
  const response = await api.get(
    `/api/tracks/mytrack/${encodeURIComponent(userId)}/${encodeURIComponent(date)}`
  );
  return Array.isArray(response.data) ? response.data : [];
}

