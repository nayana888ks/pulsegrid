export default function ServerCard({ server, liveMetrics, isSelected, onClick }) {
  const cpu = liveMetrics?.cpu_pct ?? "—";
  const mem = liveMetrics?.memory_pct ?? "—";
  const statusColor = { healthy: "#1D9E75", warning: "#EF9F27", critical: "#E24B4A" }[server.status] || "#999";

  return (
    <div onClick={onClick} style={{ borderRadius: 16, padding: "16px 18px", cursor: "pointer", minWidth: 160, flex: 1, background: isSelected ? "#EEEDFE" : "#F4F3FD", border: `2px solid ${isSelected ? "#7F77DD" : "transparent"}`, boxShadow: "0 2px 8px rgba(127,119,221,0.08)", transition: "all 0.2s ease" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <span style={{ width: 10, height: 10, borderRadius: "50%", background: statusColor, display: "inline-block" }} />
        <span style={{ fontWeight: 600, fontSize: 14, color: "#1C1A2E" }}>{server.name}</span>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
        <div style={{ flex: 1, background: "#ffffff", borderRadius: 10, padding: "8px 10px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <span style={{ fontSize: 10, color: "#8B89A8", fontWeight: 600, letterSpacing: "0.5px", marginBottom: 2 }}>CPU</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#3C3489" }}>{typeof cpu === "number" ? `${parseFloat(cpu).toFixed(1)}%` : cpu}</span>
        </div>
        <div style={{ flex: 1, background: "#ffffff", borderRadius: 10, padding: "8px 10px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <span style={{ fontSize: 10, color: "#8B89A8", fontWeight: 600, letterSpacing: "0.5px", marginBottom: 2 }}>MEM</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#3C3489" }}>{typeof mem === "number" ? `${parseFloat(mem).toFixed(1)}%` : mem}</span>
        </div>
      </div>
      <div style={{ fontSize: 11, color: "#8B89A8", textAlign: "center", textTransform: "capitalize" }}>{server.status}</div>
    </div>
  );
}
