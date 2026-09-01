import { apiClient } from './client'

// Assumes your NestJS auth.ts exposes:
//   POST /auth/login    { email, password } -> { access_token, user }
//   POST /auth/register { name, email, password } -> { access_token, user }
// Update the paths/payloads below if your routes differ.

export async function login({ email, password }) {
  const { data } = await apiClient.post('/auth/login', { email, password })
  return data
}

export async function register({ name, email, password }) {
  const { data } = await apiClient.post('/auth/register', { name, email, password })
  return data
}
