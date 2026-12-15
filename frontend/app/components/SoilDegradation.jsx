"use client";

import { useEffect, useState } from "react";
import SoilTrendChart from "./SoilTrendChart";

export default function SoilDegradation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/degradation/1")
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `API error: ${response.status}`
          );
        }

        return response.json();
      })
      .then((result) => {
        console.log("Degradation API:", result);

        setData(result);
        setLoading(false);
      })
      .catch((error) => {
        console.error(
          "Degradation API error:",
          error
        );

        setError(
          "Unable to connect to soil degradation API."
        );

        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="soil-degradation-page">
        <h2>Long-Term Soil Health</h2>
        <p>Loading soil trend...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="soil-degradation-page">
        <h2>Long-Term Soil Health</h2>

        <p>{error}</p>

        <p>
          Make sure the FastAPI backend is running
          on port 8000.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="soil-degradation-page">
        <h2>Long-Term Soil Health</h2>

        <p>
          Unable to load soil data.
        </p>
      </div>
    );
  }

  return (
    <div className="soil-degradation-page">

      <h2>
        Long-Term Soil Health
      </h2>

      <p>
        Historical soil analysis and
        future degradation prediction.
      </p>

      {/* Summary */}
      <div className="degradation-summary">

        <div className="degradation-card">
          <span>
            Current Health
          </span>

          <strong>
            {data.current_health_score ?? "N/A"}
          </strong>
        </div>

        <div className="degradation-card">
          <span>
            90-Day Prediction
          </span>

          <strong>
            {data.predicted_health_score_90_days ??
              "N/A"}
          </strong>
        </div>

        <div className="degradation-card">
          <span>
            Trend
          </span>

          <strong>
            {data.trend}
          </strong>
        </div>

        <div className="degradation-card">
          <span>
            Observations
          </span>

          <strong>
            {data.observations}
          </strong>
        </div>

      </div>

      {/* Historical Chart */}

      <SoilTrendChart
        historicalData={data.history}
      />

    </div>
  );
}
