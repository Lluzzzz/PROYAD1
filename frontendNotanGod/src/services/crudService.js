import api from "./api";

function asPaths(path, fallbackPaths = []) {
  return Array.isArray(path) ? path : [path, ...fallbackPaths];
}

async function withFallback(paths, runner) {
  let lastError;
  for (const path of paths) {
    try {
      return await runner(path);
    } catch (error) {
      lastError = error;
      const status = error?.response?.status;
      if (status !== 404 && status !== 405) {
        throw error;
      }
    }
  }
  throw lastError;
}

export function createCrudService(path, fallbackPaths = []) {
  const paths = asPaths(path, fallbackPaths);

  return {
    async list(params = {}) {
      return withFallback(paths, async (currentPath) => {
        const response = await api.get(currentPath, { params });
        return response.data;
      });
    },
    async get(id) {
      return withFallback(paths, async (currentPath) => {
        const response = await api.get(`${currentPath}${id}/`);
        return response.data;
      });
    },
    async create(payload) {
      return withFallback(paths, async (currentPath) => {
        const response = await api.post(currentPath, payload);
        return response.data;
      });
    },
    async update(id, payload) {
      return withFallback(paths, async (currentPath) => {
        const response = await api.patch(`${currentPath}${id}/`, payload);
        return response.data;
      });
    },
    async patch(id, payload) {
      return withFallback(paths, async (currentPath) => {
        const response = await api.patch(`${currentPath}${id}/`, payload);
        return response.data;
      });
    },
    async remove(id) {
      return withFallback(paths, async (currentPath) => {
        const response = await api.delete(`${currentPath}${id}/`);
        return response.data;
      });
    },
    async action(id, actionName, payload = {}) {
      return withFallback(paths, async (currentPath) => {
        const response = await api.post(`${currentPath}${id}/${actionName}/`, payload);
        return response.data;
      });
    }
  };
}
