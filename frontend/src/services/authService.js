import api from './api';

export async function registerUser(userData) {
  const response = await api.post('/api/users/register', {
    name: userData.name,
    age: Number(userData.age),
    email: userData.email,
    password: userData.password,
    height: Number(userData.height),
    weight: Number(userData.weight),
    role: userData.role || 'user',
  });
  return response.data;
}

export async function loginUser(credentials) {
  const response = await api.post('/api/users/login', {
    email: credentials.email,
    password: credentials.password,
  });

  const data = response.data;
  if (!data?.Token) {
    const error = new Error(data?.message || 'Login failed. Please check your credentials.');
    error.userMessage = data?.message || 'Login failed. Please check your credentials.';
    throw error;
  }

  return data;
}

