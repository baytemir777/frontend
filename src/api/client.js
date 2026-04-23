const API_URL = process.env.VITE_API_URL || '/api/v1';
const API_FALLBACK_URL = 'http://127.0.0.1:8000/api/v1';

async function request(path, options = {}) {
  const {
    token: explicitToken,
    authRequired = false,
    headers: rawHeaders,
    ...fetchOptions
  } = options;

  const token = explicitToken || localStorage.getItem('token');
  const headers = new Headers(rawHeaders || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (authRequired && !headers.has('Authorization')) {
    throw new Error('Not authenticated');
  }

  const requestInit = {
    ...fetchOptions,
    headers,
  };

  try {
    return await fetch(`${API_URL}${path}`, requestInit);
  } catch (error) {
    if (API_URL === API_FALLBACK_URL) {
      throw error;
    }

    return fetch(`${API_FALLBACK_URL}${path}`, requestInit);
  }
}

export { API_URL, request };
