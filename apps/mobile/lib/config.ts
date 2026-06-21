import Constants from 'expo-constants';

type Extra = {
  apiUrl?: string;
  socketUrl?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/**
 * Resolution order: EXPO_PUBLIC_* env (set per EAS build profile) →
 * app.json `extra` → localhost default.
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? 'http://localhost:5000';

export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ?? extra.socketUrl ?? API_URL;
