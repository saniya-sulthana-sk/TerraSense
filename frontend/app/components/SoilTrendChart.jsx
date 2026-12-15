"use client";

import React from "react";

export default function SoilTrendChart({
  historicalData = [],
}) {
  if (!historicalData.length) {
    return (
      <div className="trend-empty">
        Not enough historical soil records
        to display a trend.
      </div>
    );
  }

  const width = 700;
  const height = 320;
  const padding = 45;

  const scores = historicalData.map((item) =>
    Number(item.health_score)
  );

  const minScore = Math.min(...scores, 0);
  const maxScore = Math.max(...scores, 100);

  const range = maxScore - minScore || 1;

  const getX = (index) => {
    return (
      padding +
      (index /
        Math.max(historicalData.length - 1, 1)) *
        (width - padding * 2)
    );
  };

  const getY = (score) => {
    return (
      height -
      padding -
      ((Number(score) - minScore) / range) *
        (height - padding * 2)
    );
  };

  const points = historicalData
    .map((item, index) => {
      return `${getX(index)},${getY(
        item.health_score
      )}`;
    })
    .join(" ");

  return (
    <div className="soil-trend-card">

      <div className="trend-header">
        <div>
          <h3>Soil Health Trend</h3>

          <p>
            Historical soil-health score
          </p>
        </div>
      </div>

      <div className="trend-chart-wrapper">

        <svg
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          role="img"
          aria-label="Historical soil health trend"
        >

          {/* Y Axis */}
          <line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={height - padding}
            stroke="currentColor"
            opacity="0.25"
          />
          <text
            x={padding - 10}
            y={padding}
            textAnchor="end"
            fontSize="10"
            fill="currentColor"
            opacity="0.5"
          >
            100
          </text>
          <text
            x={padding - 10}
            y={height - padding}
            textAnchor="end"
            fontSize="10"
            fill="currentColor"
            opacity="0.5"
          >
            0
          </text>

          {/* X Axis */}
          <line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            stroke="currentColor"
            opacity="0.25"
          />

          {/* Trend Line */}
          <polyline
            points={points}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {historicalData.map((item, index) => (
            <circle
              key={index}
              cx={getX(index)}
              cy={getY(item.health_score)}
              r="6"
              fill="currentColor"
            />
          ))}

        </svg>
      </div>

      {/* Historical Values */}
      <div className="trend-values" style={{marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px'}}>

        {historicalData.map((item, index) => (
          <div
            key={index}
            className="trend-value"
            style={{padding: '12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', background: '#f8faf9'}}
          >

            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px'}}>
              <span style={{fontSize: '13px', fontWeight: '600', color: 'var(--muted)'}}>
                {new Date(
                  item.date
                ).toLocaleDateString()}
              </span>

              <strong style={{color: 'var(--green)', fontSize: '15px'}}>
                Score: {Number(
                  item.health_score
                ).toFixed(1)}
              </strong>
            </div>

            <div style={{fontSize: '11px', color: '#888', letterSpacing: '0.02em'}}>
              N:{item.nitrogen} • P:{item.phosphorus} • K:{item.potassium} • pH:{item.ph}
            </div>

          </div>
        ))}

      </div>

    </div>
  );
}