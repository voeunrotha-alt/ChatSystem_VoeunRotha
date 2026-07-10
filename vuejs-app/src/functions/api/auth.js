import axios from 'axios';

const APP_API_URL = (
  import.meta.env.VITE_APP_API_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:8000/api'
).replace(/\/$/, '');

const api = axios.create({
  baseURL: APP_API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export async function apiSignUp(user) {
  return await api.post('/signup', user);
}

export async function apiSignIn(user) {
  return await api.post('/signin', user);
}

export async function apiSignOut(token) {
  return await api.post('/signout', null, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function apiVerify(token) {
  return await api.get('/verify', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
