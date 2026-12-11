import AsyncStorage from '@react-native-async-storage/async-storage';
import env from 'env';
import createFetchClient from 'openapi-fetch';
import createClient from 'openapi-react-query';
import { signOut, updateSessionToken } from '../hooks/useAuth';
import type { paths } from '../types/schema';

const fetchClient = createFetchClient<paths>({
  baseUrl: env.EXPO_PUBLIC_API_URL,
});

fetchClient.use({
  async onRequest({ request }) {
    await updateSessionToken();

    const token = await AsyncStorage.getItem('session-token');
    if (token) {
      request.headers.set('Authorization', `Bearer ${token}`);
    }
    return request;
  },
  async onResponse({ request, response }) {
    if (response.status !== 401 || !request.headers.has('Authorization')) {
      return;
    }

    const refreshed = await updateSessionToken(true);
    if (!refreshed) {
      return;
    }

    const newToken = await AsyncStorage.getItem('session-token');
    if (!newToken) {
      await signOut();
      return;
    }

    try {
      const headers = new Headers(request.headers);
      headers.set('Authorization', `Bearer ${newToken}`);
      const retryResponse = await fetch(new Request(request, { headers }));
      if (retryResponse.status === 401) {
        await signOut();
      }
      if (retryResponse instanceof Response) {
        return retryResponse;
      }
      return;
    } catch {
      return;
    }
  },
});

export const api = createClient(fetchClient);
export { fetchClient };
