import { io } from "socket.io-client";

const BASE_URL = "http://localhost:4000";
export const socket = io(BASE_URL, { autoConnect: true });

export async function fetchServers() {
  const res = await fetch(`${BASE_URL}/api/servers`);
  return res.json();
}

export async function fetchServerHistory(serverId, minutes = 15) {
  const res = await fetch(`${BASE_URL}/api/servers/${serverId}/history?minutes=${minutes}`);
  return res.json();
}

export async function fetchAlerts() {
  const res = await fetch(`${BASE_URL}/api/alerts`);
  return res.json();
}
