// API utility for connecting frontend to backend
// Backend base URL
export const BASE_URL = "http://localhost:9191/api";

// Example: Auth login
export async function login(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  return res.json();
}

// Example: Get tasks (with JWT)
export async function getTasks(token) {
  const res = await fetch(`${BASE_URL}/tasks`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return res.json();
}

// Example: Get notifications
export async function getNotifications(token) {
  const res = await fetch(`${BASE_URL}/notifications`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return res.json();
}

// Add more API calls as needed for chat, files, comments, etc.
