const BACKEND_PORT = 5005;
const BASE_URL = `http://localhost:${BACKEND_PORT}`;

export const apiCall = async (path: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE', body?: unknown, token?: string) => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data;
};

export const getStore = (token: string) => apiCall('/store', 'GET', undefined, token);
export const saveStore = (token: string, store: unknown) => apiCall('/store', 'PUT', { store }, token);
