import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from "recharts";
import { fetchServerHistory } from "../api/client";

const MAX_POINTS = 20;

export default function ServerDetailPanel({ server, latestMetric }) {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    setChartData([]);
    fetchServerHistory(server.id, 15).then((rows) => {
      const formatted = rows.slice(-MAX_POINTS).map((r) => ({
        time: new Date(r.time).toLocaleTimeString(),
        CPU: parseFloat(parseFloat(r.cpu_pct).toFixed(1)),
        Memory: parseFloat(parseFloat(r.memory_pct).toFixed(1)),
      }));
      setChartData(formatted);
    });
  }, [server.id]);

  useEffect(() => {
    if (!latestMetric) return;
    if (parseInt(latestMetric.server_id) !== server.id) return;
    setChartData((prev) => {
      const updated = [
        ...prev,
        {
          time: new Date(latestMetric.time).toLocaleTimeString(),
          CPU: parseFloat(parseFloat(latestMetric.cpu_pct).toFixed(1)),
          Memory: parseFloat(parseFloat(latestMetric.memory_pct).toFixed(1)),
        },
      ];
      return updated.length > MAX_POINTS ? updated.slice(-MAX_POINTS) : updated;
    });
  }, [latestMetric, server.id]);

  return (
    <div style={{
      background: "#ffffff",
      borderRadius: 20,
      padding: "24px 28px",
      boxShadow: "0 4px 20px rgba(127,119,221,0.10)",
      marginTop: 24,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: "#1C1A2E", margin: 0 }}>
          {server.name} — last 15 minutes
        </h2>
        <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#8B89A8" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#7F77DD", display: "inline-block" }}></span>
            CPU %
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: 2, background: "#CECBF6", display: "inline-block" }}></span>
            Memory %
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#F0EEF8" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: "#8B89A8" }}
            interval="preserveStartEnd"
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "#8B89A8" }}
            tickFormatter={(v) => `${v}%`}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value, name) => [`${value}%`, name]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #E8E6F0",
              fontSize: 13,
              color: "#1C1A2E",
            }}
          />
          <Bar dataKey="CPU" fill="#7F77DD" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="Memory" fill="#CECBF6" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}