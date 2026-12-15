const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(
  /\/$/,
  "",
);
const TOKEN_KEY = "podcast-studio-token";

async function request(path, options = {}) {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && !headers.has("Authorization"))
    headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (response.status === 401 && token)
      window.dispatchEvent(new Event("auth:expired"));
    const message =
      typeof result === "object" && result?.message
        ? result.message
        : `Permintaan gagal (${response.status})`;
    throw new Error(message);
  }

  return result;
}

export function getPodcasts(params) {
  const query = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
    sort: params.sort,
    order: params.order,
    fields: "judul,host,kategori,jumlahEpisode,bahasa,hostDetail,createdAt",
  });
  for (const field of ["kategori", "judul", "host", "bahasa"]) {
    if (params[field]?.trim()) query.set(field, params[field].trim());
  }
  return request(`/podcasts?${query}`);
}

export function createPodcast(podcast) {
  return request("/podcasts", {
    method: "POST",
    body: JSON.stringify(podcast),
  });
}

export function getPodcastById(id) {
  return request(`/podcasts/${encodeURIComponent(id)}`);
}

export function updatePodcast(id, podcast) {
  return request(`/podcasts/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(podcast),
  });
}

export function deletePodcast(id) {
  return request(`/podcasts/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function loginUser(credentials) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function registerUser(user) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(user),
  });
}
