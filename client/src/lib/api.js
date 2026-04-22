import { API_BASE_URL } from './constants.js';

async function fetcher(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `HTTP error! status: ${res.status}`);
  }

  if (res.status === 204) return null;

  return res.json();
}

const pathsEndpoints = {
  async getPaths() {
    const data = await fetcher('/api/paths');
    return data.paths;
  },

  async createPath(pathData) {
    const data = await fetcher('/api/paths', {
      method: 'POST',
      body: JSON.stringify(pathData),
    });
    return data.newPath;
  },

  async deletePath(id) {
    return fetcher(`/api/paths/${id}`, { method: 'DELETE' });
  },
}

const waypointsEndpoints = {
  async getWaypoints(pathId) {
    const data = await fetcher(`/api/waypoints/${pathId}`);
    return data.waypoints;
  },

  async createWaypoint(waypointData) {
    const data = await fetcher('/api/waypoints', {
      method: 'POST',
      body: JSON.stringify(waypointData),
    });
    return data.created;
  },

  async updateWaypoint(id, waypointData) {
    const data = await fetcher(`/api/waypoints/${id}`, {
      method: 'PUT',
      body: JSON.stringify(waypointData),
    });
    return data.updated;
  },

  async deleteWaypoint(id) {
    return fetcher(`/api/waypoints/${id}`, { method: 'DELETE' });
  },
}

const mathEndpoints = {
  async calculatePosition(pathId, timeMs) {
    return fetcher(`/api/waypoints/${pathId}/position?timeMs=${timeMs}`);
  }
}

export default {
  ...pathsEndpoints,
  ...waypointsEndpoints,
  ...mathEndpoints,
};

