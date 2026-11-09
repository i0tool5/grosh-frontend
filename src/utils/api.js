export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function getAuthHeaders() {
  if (window.keycloak.isTokenExpired()) {
    const isTokenUpdated = await window.keycloak.updateToken(300);
    if (!isTokenUpdated) {
      throw new ApiError('Session expired', 401);
    }
  }
  return {
    Authorization: `Bearer ${window.keycloak.token}`,
  };
}

function apiUrl(path) {
  return `${window.location.protocol}//${window.location.host}/api${path}`;
}

export async function apiFetch(path, options = {}) {
  const headers = {
    ...options.headers,
    ...(await getAuthHeaders()),
  };

  const response = await fetch(apiUrl(path), {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    // Some endpoints (e.g. DELETE) respond with an empty body.
    return null;
  }

  try {
    return await response.json();
  } catch {
    throw new ApiError('Server returned an unexpected response', response.status);
  }
}
