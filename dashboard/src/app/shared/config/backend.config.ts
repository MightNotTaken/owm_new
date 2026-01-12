declare global {
  interface Window {
    __env?: {
      apiBaseUrl?: string;
    };
  }
}

const buildBaseUrl = () => {
  if (typeof window === 'undefined') {
    return 'http://178.16.137.20:3010/api/v1';
  }

  const { __env } = window;
  if (__env?.apiBaseUrl) {
    return __env.apiBaseUrl.replace(/\/+$/, '');
  }

  return 'http://178.16.137.20:3010/api/v1';
};

const API_BASE_URL = buildBaseUrl();

export const buildApiUrl = (path: string) => {
  const normalizedPath = path.replace(/^\/+/, '');
  return `${API_BASE_URL}/${normalizedPath}`;
};

export const BACKEND_API_BASE = API_BASE_URL;

export {};

