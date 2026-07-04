import { useEffect, useState } from "react";
import { fetchAlerts } from "../api/client";

export default function AlertsFeed({ latestAlert }) {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => { fetchAlerts().then(setAlerts); }, []);

  useEffect(() => {
    if (!latestAlert) return;
    setAlerts((prev) => [latestAlert, ...prev].slice(0, 100));
  }, [latestAlert]);

  return (
    <div style={{ background: "#ffffff", borderRadius: 20, padding: "20px 24px", boxShadow: "0 4px 20px rgba(127,119,221,0.10)", marginTop: 24 }}>
      <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1C1A2E", marginTop: 0, marginBottom: 14 }}>?? Alerts</h3>
      {alerts.length === 0 && <p style={{ color: "#8B89A8", fontSize: 13 }}>No alerts yet — all servers looking normal.</p>}
      <div style={{ maxHeight: 300, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {alerts.map((alert) => (
          <div key={alert.id ?? alert.time} style={{ display: "flex", alignItems: "flex-start", gap: 10, background: "#FBEAF0", borderRadius: 12, padding: "10px 14px" }}>
            <span style={{ fontSize: 12, marginTop: 2 }}>??</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "#1C1A2E" }}>{alert.message}</div>
              <div style={{ fontSize: 11, color: "#8B89A8", marginTop: 2, textTransform: "capitalize" }}>
                {new Date(alert.time).toLocaleTimeString()} · {alert.anomaly_type?.replace("_", " ")}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
