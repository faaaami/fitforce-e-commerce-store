import * as signalR from "@microsoft/signalr";

// Browser event fired for every realtime notification; pages listen to refresh their data.
export const REALTIME_EVENT = "fitforce:realtime";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const HUB_URL = `${API_URL.replace(/\/api\/?$/, "")}/hubs/notifications`;

// Opens a notifications connection that signs in with the token stored under tokenKey
// ("token" for shoppers, "adminToken" for the admin panel). Returns a stop function.
export const startRealtime = ({ tokenKey, onEvent }) => {
  const connection = new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL, { accessTokenFactory: () => localStorage.getItem(tokenKey) || "" })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build();

  connection.on("notification", onEvent);

  let stopped = false;
  connection.start().catch(() => {
    if (!stopped) console.warn("Realtime notifications are offline");
  });

  return () => {
    stopped = true;
    connection.stop();
  };
};
