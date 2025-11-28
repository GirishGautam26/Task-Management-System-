// Chat API utility for frontend-backend integration
export const CHAT_BASE_URL = "http://localhost:9191/api/chat";

// Send a chat message (REST)
export async function sendChatMessage(token, content, receiverId, messageType = "USER") {
  const res = await fetch(`${CHAT_BASE_URL}/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ content, receiverId, messageType })
  });
  return res.json();
}

// Get chat messages between two users
export async function getMessagesBetween(token, userId) {
  const res = await fetch(`${CHAT_BASE_URL}/between/${userId}`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return res.json();
}

// WebSocket connection for real-time chat
export function connectChatWebSocket(token, onMessage) {
  const ws = new WebSocket(`ws://localhost:9191/api/ws`);
  ws.onopen = () => {
    // Optionally send auth token or subscribe to topics
  };
  ws.onmessage = (event) => {
    onMessage(event.data);
  };
  return ws;
}