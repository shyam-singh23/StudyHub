const API_BASE = '/api';

export function getAuthToken() {
  return localStorage.getItem('studyhub_token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('studyhub_token', token);
  } else {
    localStorage.removeItem('studyhub_token');
  }
}

function cleanQuery(params = {}) {
  const clean = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '' && value !== 'undefined') {
      clean[key] = value;
    }
  }
  const query = new URLSearchParams(clean).toString();
  return query ? `?${query}` : '';
}

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Network or server request failed.');
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => request('/auth/me'),

  // College & Branches
  getCurrentCollege: () => request('/colleges/current'),
  getBranches: () => request('/branches'),
  getBranchById: (id) => request(`/branches/${id}`),

  // Subjects & Units
  getSubjects: (params = {}) => request(`/subjects${cleanQuery(params)}`),
  getSubjectById: (id) => request(`/subjects/${id}`),

  // Resources (Minor 1, Minor 2, Semester PYQs, Notes, Syllabus)
  getResources: (params = {}) => request(`/resources${cleanQuery(params)}`),
  getResourceById: (id) => request(`/resources/${id}`),
  downloadResource: (id) => request(`/resources/${id}/download`, { method: 'POST' }),
  fetchResourceFile: async (id) => {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/resources/${id}/file`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Please sign in to download this file.');
    }
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return res.json();
    }
    const blob = await res.blob();
    return { blobUrl: URL.createObjectURL(blob) };
  },
  toggleBookmark: (id) => request(`/resources/${id}/bookmark`, { method: 'POST' }),
  getBookmarkedResources: () => request('/resources/bookmarked'),

  // Admin Operations
  getAdminStats: () => request('/admin/stats'),
  createBranch: (data) => request('/admin/branches', { method: 'POST', body: JSON.stringify(data) }),
  updateBranch: (id, data) => request(`/admin/branches/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBranch: (id) => request(`/admin/branches/${id}`, { method: 'DELETE' }),

  createSubject: (data) => request('/admin/subjects', { method: 'POST', body: JSON.stringify(data) }),
  updateSubject: (id, data) => request(`/admin/subjects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSubject: (id) => request(`/admin/subjects/${id}`, { method: 'DELETE' }),

  createUnit: (data) => request('/admin/units', { method: 'POST', body: JSON.stringify(data) }),
  updateUnit: (id, data) => request(`/admin/units/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUnit: (id) => request(`/admin/units/${id}`, { method: 'DELETE' }),

  createResource: (data) => request('/admin/resources', {
    method: 'POST',
    body: data instanceof FormData ? data : JSON.stringify(data)
  }),
  updateResource: (id, data) => request(`/admin/resources/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteResource: (id) => request(`/admin/resources/${id}`, { method: 'DELETE' }),

  getAdminUsers: () => request('/admin/users'),
  getAdminTable: (tableName) => request(`/admin/tables/${encodeURIComponent(tableName)}`),
};
