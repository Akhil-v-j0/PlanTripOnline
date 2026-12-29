export const API_BASE_URL = 'https://backend.plantriponline.com';




function handle401() {
  const hadToken = Boolean(localStorage.getItem('token'));
  ['token', 'userRole', 'userName', 'userEmail'].forEach(k => localStorage.removeItem(k));
  const path = window.location.pathname;
  const isProtectedPath =
    path.startsWith('/admin-dashboard') ||
    path.startsWith('/user-dashboard') ||
    path.startsWith('/book-trip');
  
  if (isProtectedPath && !path.includes('/login')) {
    window.location.replace(hadToken ? '/login?session=expired' : '/login');
  }
}




export const apiFetch = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  return await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    },
  });
};


export const adminFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const url   = `${API_BASE_URL}${endpoint}`;
  const res   = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  
  if (res.status === 401) {
    handle401();
    throw new Error('Session expired. Please log in again.');
  }

  return res;
};


export const adminGet = async (endpoint) => {
  const res = await adminFetch(endpoint);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
};


export const adminPost = async (endpoint, body) => {
  const res = await adminFetch(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
};


export const adminPut = async (endpoint, body) => {
  const res = await adminFetch(endpoint, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
};


export const adminPatch = async (endpoint, body) => {
  const res = await adminFetch(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
};


export const adminDelete = async (endpoint) => {
  const res = await adminFetch(endpoint, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json().catch(() => ({ success: true }));
};


export const adminUpload = async (file) => {
  const token = localStorage.getItem('token');
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE_URL}/api/admin/upload`, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: form,
  });
  if (res.status === 401) {
    ['token','userRole','userName','userEmail'].forEach(k => localStorage.removeItem(k));
    window.location.replace('/login?session=expired');
    throw new Error('Session expired');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Upload failed ${res.status}`);
  }
  return res.json();
};


export const publicPost = async (endpoint, body) => {
  const token = localStorage.getItem('token');
  const res = await apiFetch(endpoint, {
    method: 'POST',
    headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Error ${res.status}`);
  }
  return res.json();
};
