import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthResponse } from '@chat-demo/shared-types';

const TOKEN_KEY = 'accessToken';
const USER_KEY = 'authUser';

type StoredUser = AuthResponse['user'];

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setUser(user: StoredUser): Promise<void> {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getUser(): Promise<StoredUser | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

/** Persist token + user together after login/register. */
export async function saveSession(auth: AuthResponse): Promise<void> {
  await Promise.all([setToken(auth.accessToken), setUser(auth.user)]);
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}
