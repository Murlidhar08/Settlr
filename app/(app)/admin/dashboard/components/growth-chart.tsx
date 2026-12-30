"use client";

import { cn } from "@/lib/utils";
import type { GrowthDataPoint } from "@/types/admin-dashboard";
import { Users } from "lucide-react";
import { useId, useMemo, useState } from "react";

interface GrowthChartProps {
  data: GrowthDataPoint[];
  timeframe: "14d" | "6m";
  onTimeframeChange: (tf: "14d" | "6m") => void;
}

export function GrowthChart({
  data,
  timeframe,
  onTimeframeChange,
}: GrowthChartProps) {
  const gradientId = useId();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 700;
  const height = 240;
  const marginLeft = 40;
  const marginRight = 24;
  const marginTop = 20;
  const marginBottom = 36;

  const chartWidth = width - marginLeft - marginRight;
  const chartHeight = height - marginTop - marginBottom;
  const baselineY = height - marginBottom;
  const topY = marginTop;
  const midY = (topY + baselineY) / 2;

  const { points, areaPath, linePath, maxVal, totalRegistrations } = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        points: [],
        areaPath: "",
        linePath: "",
        maxVal: 4,
        totalRegistrations: 0,
      };
    }

    const total = data.reduce((acc, item) => acc + item.count, 0);
    const rawMax = Math.max(...data.map((d) => d.count), 0);
    const ceiling = rawMax <= 4 ? 4 : Math.ceil(rawMax * 1.15);
    const stepWidth = chartWidth / (data.length - 1 || 1);

    const pts = data.map((d, index) => {
      const x = marginLeft + index * stepWidth;
      const y = baselineY - (d.count / ceiling) * chartHeight;
      return {
        x,
        y,
        count: d.count,
        label: d.label,
        date: d.date,
        sliceX: index === 0 ? marginLeft : x - stepWidth / 2,
        sliceWidth:
          index === 0 || index === data.length - 1 ? stepWidth / 2 : stepWidth,
      };
    });

    if (pts.length === 1) {
      const p = pts[0];
      return {
        points: pts,
        areaPath: "",
        linePath: `M ${marginLeft} ${p.y} L ${width - marginRight} ${p.y}`,
        maxVal: ceiling,
        totalRegistrations: total,
      };
    }

    let lPath = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = i > 0 ? pts[i - 1] : pts[i];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = i < pts.length - 2 ? pts[i + 2] : p2;

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      lPath += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    const lastPt = pts[pts.length - 1];
    const firstPt = pts[0];
    const aPath = `${lPath} L ${lastPt.x} ${baselineY} L ${firstPt.x} ${baselineY} Z`;

    return {
      points: pts,
      areaPath: aPath,
      linePath: lPath,
      maxVal: ceiling,
      totalRegistrations: total,
    };
  }, [data, chartWidth, chartHeight, baselineY, marginLeft, marginRight, width]);

  const activePoint = hoveredIndex !== null ? points[hoveredIndex] : null;

  return (
    <section
      aria-labelledby="growth-chart-heading"
      className="rounded-xl border border-border/70 bg-card shadow-xs p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2
              id="growth-chart-heading"
              className="text-base font-medium text-foreground"
            >
              User growth
            </h2>
            <span className="font-mono text-xs tabular-nums text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md">
              +{totalRegistrations}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            New accounts over the last {timeframe === "14d" ? "14 days" : "6 months"}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/60 border border-border/70 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onTimeframeChange("14d")}
            className={cn(
              "px-3 h-7 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer",
              timeframe === "14d"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            14 days
          </button>
          <button
            type="button"
            onClick={() => onTimeframeChange("6m")}
            className={cn(
              "px-3 h-7 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer",
              timeframe === "6m"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            6 months
          </button>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center text-xs text-muted-foreground border border-dashed border-border/70 rounded-lg space-y-2">
          <Users className="size-6 text-muted-foreground/50" strokeWidth={1.5} />
          <p className="text-sm font-medium text-foreground">No registrations yet</p>
          <p>New accounts for this period will appear here</p>
        </div>
      ) : (
        <div className="relative" onMouseLeave={() => setHoveredIndex(null)}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-56 sm:h-64 overflow-visible select-none"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="currentColor"
                  className="text-primary"
                  stopOpacity="0.16"
                />
                <stop
                  offset="100%"
                  stopColor="currentColor"
                  className="text-primary"
                  stopOpacity="0.0"
                />
              </linearGradient>
            </defs>

            <g className="text-border/60">
              <line
                x1={marginLeft}
                y1={topY}
                x2={width - marginRight}
                y2={topY}
                stroke="currentColor"
                strokeDasharray="3 3"
              />
              <line
                x1={marginLeft}
                y1={midY}
                x2={width - marginRight}
                y2={midY}
                stroke="currentColor"
                strokeDasharray="3 3"
              />
              <line
                x1={marginLeft}
                y1={baselineY}
                x2={width - marginRight}
                y2={baselineY}
                stroke="currentColor"
                className="text-border"
              />
            </g>

            <g className="text-[12px] font-mono fill-muted-foreground select-none">
              <text x={marginLeft - 8} y={topY + 4} textAnchor="end">
                {maxVal}
              </text>
              <text x={marginLeft - 8} y={midY + 4} textAnchor="end">
                {Math.round(maxVal / 2)}
              </text>
              <text x={marginLeft - 8} y={baselineY + 4} textAnchor="end">
                0
              </text>
            </g>

            {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}

            {linePath && (
              <path
                d={linePath}
                fill="none"
                className="stroke-primary"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {activePoint && (
              <line
                x1={activePoint.x}
                y1={topY}
                x2={activePoint.x}
                y2={baselineY}
                className="stroke-primary/40"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
            )}

            {points.map((pt, idx) => (
              <g key={idx}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIndex === idx ? 5 : 2.5}
                  className={cn(
                    "transition-[r,fill] duration-150 pointer-events-none",
                    hoveredIndex === idx
                      ? "fill-primary stroke-background stroke-2"
                      : "fill-primary"
                  )}
                />
                <rect
                  x={pt.sliceX}
                  y={topY}
                  width={pt.sliceWidth}
                  height={chartHeight}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(idx)}
                />
              </g>
            ))}

            <g className="text-[12px] font-mono fill-muted-foreground select-none">
              {points.map((pt, idx) => {
                const showLabel =
                  timeframe === "6m"
                    ? true
                    : idx === 0 || idx === points.length - 1 || idx % 3 === 0;
                if (!showLabel) return null;

                return (
                  <text key={idx} x={pt.x} y={baselineY + 20} textAnchor="middle">
                    {pt.label}
                  </text>
                );
              })}
            </g>
          </svg>

          {activePoint && (
            <div
              className="absolute pointer-events-none z-20 px-3 py-1.5 rounded-lg bg-popover border border-border/80 shadow-md text-popover-foreground text-center animate-in fade-in duration-100"
              style={{
                left: `${(activePoint.x / width) * 100}%`,
                top: `${(activePoint.y / height) * 100}%`,
                transform:
                  activePoint.y < 70
                    ? "translate(-50%, 14px)"
                    : "translate(-50%, -120%)",
              }}
            >
              <div className="text-xs text-muted-foreground">
                {activePoint.label}
              </div>
              <div className="font-mono text-sm font-medium tabular-nums text-primary">
                {activePoint.count} {activePoint.count === 1 ? "user" : "users"}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
