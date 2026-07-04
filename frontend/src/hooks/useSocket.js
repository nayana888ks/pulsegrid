import { useEffect, useState } from "react";
import { socket } from "../api/client";

export function useSocket() {
  const [latestMetric, setLatestMetric] = useState(null);
  const [latestAlert, setLatestAlert] = useState(null);

  useEffect(() => {
    socket.on("metric:update", (metric) => setLatestMetric(metric));
    socket.on("alert:new", (alert) => setLatestAlert(alert));
    return () => {
      socket.off("metric:update");
      socket.off("alert:new");
    };
  }, []);

  return { latestMetric, latestAlert };
}
