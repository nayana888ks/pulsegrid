export default function SummaryBar({ servers }) {
  const healthy = servers.filter((s) => s.status === "healthy").length;
  const warning = servers.filter((s) => s.status === "warning").length;
  const critical = servers.filter((s) => s.status === "critical").length;

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 28px", background: "#ffffff", borderBottom: "1px solid #E8E6F0", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
      <span style={{ fontWeight: 700, fontSize: 18, color: "#1C1A2E" }}>?? PulseGrid</span>
      <div style={{ display: "flex", gap: 10 }}>
        <span style={{ padding: "4px 14px", borderRadius: 999, fontSize: 13, fontWeight: 500, background: "#E1F5EE", color: "#085041" }}>{healthy} healthy</span>
        <span style={{ padding: "4px 14px", borderRadius: 999, fontSize: 13, fontWeight: 500, background: "#FFF7E6", color: "#7A4F00" }}>{warning} warning</span>
        <span style={{ padding: "4px 14px", borderRadius: 999, fontSize: 13, fontWeight: 500, background: "#FBEAF0", color: "#72243E" }}>{critical} critical</span>
      </div>
    </div>
  );
}
