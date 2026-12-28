export const BE_URL = "http://localhost:3500";

export function getAuthHeaders(): Record<string, string> {
	const token = localStorage.getItem("auth_token");
	return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function checkHealth(badgeId = "be-status-badge"): Promise<void> {
	const badge = document.getElementById(badgeId);
	if (!badge) return;
	try {
		const res = await fetch(`${BE_URL}/health`);
		if (res.ok) {
			badge.textContent = "BE Terhubung";
			badge.className = "status-badge connected";
		} else {
			badge.textContent = "BE Bermasalah";
			badge.className = "status-badge disconnected";
		}
	} catch {
		badge.textContent = "BE Terputus";
		badge.className = "status-badge disconnected";
	}
}

export async function fetchBeJson<T = unknown>(path: string, init?: RequestInit): Promise<T> {
	const headers = {
		"Content-Type": "application/json",
		...getAuthHeaders(),
		...(init?.headers || {}),
	};
	const res = await fetch(`${BE_URL}${path}`, { ...init, headers });
	if (res.status === 401) {
		throw new Error("UNAUTHORIZED");
	}
	if (!res.ok) {
		const err = await res.json().catch(() => ({}));
		throw new Error(err.error || err.message || `HTTP ${res.status}`);
	}
	if (res.status === 204) {
		return undefined as T;
	}
	const text = await res.text();
	return (text ? JSON.parse(text) : undefined) as T;
}
