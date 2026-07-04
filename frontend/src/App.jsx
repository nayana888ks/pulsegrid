import { useEffect, useState } from "react";
import { fetchServers } from "./api/client";
import { useSocket } from "./hooks/useSocket";
import SummaryBar from "./components/SummaryBar";
import ServerCard from "./components/ServerCard";
import ServerDetailPanel from "./components/ServerDetailPanel";
import AlertsFeed from "./components/AlertsFeed";

export default function App() {
  const [servers, setServers] = useState([]);
  const [selectedServer, setSelectedServer] = useState(null);
  const [liveMetricsMap, setLiveMetricsMap] = useState({});
  const { latestMetric, latestAlert } = useSocket();

  useEffect(() => {
    fetchServers().then((data) => {
      setServers(data);
      setSelectedServer(data[0] ?? null);
    });
  }, []);

  useEffect(() => {
    if (!latestMetric) return;
    setLiveMetricsMap((prev) => ({
      ...prev,
      [latestMetric.server_id]: latestMetric,
    }));
  }, [latestMetric]);

  useEffect(() => {
    if (!latestAlert) return;
    setServers((prev) =>
      prev.map((s) =>
        s.id === latestAlert.server_id ? { ...s, status: "critical" } : s
      )
    );
  }, [latestAlert]);

  return (
    <div style={{ minHeight: "100vh", background: "#F4F3FD", fontFamily: "Inter, Segoe UI, sans-serif" }}>
      <SummaryBar servers={servers} />
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 24px" }}>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 0 }}>
          {servers.map((server) => (
            <ServerCard
              key={server.id}
              server={server}
              liveMetrics={liveMetricsMap[server.id]}
              isSelected={selectedServer?.id === server.id}
              onClick={() => setSelectedServer(server)}
            />
          ))}
        </div>
        <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ flex: 2, minWidth: 320 }}>
            {selectedServer && (
              <ServerDetailPanel server={selectedServer} latestMetric={latestMetric} />
            )}
          </div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <AlertsFeed latestAlert={latestAlert} />
          </div>
        </div>
      </div>
    </div>
  );
}
