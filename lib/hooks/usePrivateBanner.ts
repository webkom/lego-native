import { api } from '../services/api';

export const usePrivateBanner = () => {
  return api.useQuery('get', '/api/v1/banners/current-private/');
};
