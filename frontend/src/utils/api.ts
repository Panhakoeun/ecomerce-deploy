const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function handleResponse(response: Response) {
  let data: any;
  try {
    data = await response.json();
  } catch {
    data = { message: response.statusText };
  }
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export const api = {
  get: async (endpoint: string, token?: string) => {
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await fetch(`${API_BASE}${endpoint}`, { headers });
    return handleResponse(response);
  },

  post: async (endpoint: string, data: unknown, token?: string) => {
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  put: async (endpoint: string, data: unknown, token: string) => {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  delete: async (endpoint: string, token: string) => {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },
};
