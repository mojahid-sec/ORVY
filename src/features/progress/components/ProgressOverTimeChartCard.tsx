import { useMemo, useState } from 'react';
import type { ProgressAnalyticsSnapshot, ProgressTimeRange } from '@/src/types/index.ts';
import {
  type ProgressLineDatum,
  buildProgressOverTimeSeries,
} from '../services/progressCharts.ts';

interface ProgressOverTimeChartCardProps {
  snapshot: ProgressAnalyticsSnapshot;
  timeRange: ProgressTimeRange;
  isBn: boolean;
}

type LineMetric = 'cumulative' | 'accuracy';

const SVG_WIDTH = 820;
const SVG_HEIGHT = 270;
const PAD_LEFT = 44;
const PAD_RIGHT = 20;
const PAD_TOP = 20;
const PAD_BOTTOM = 34;
const PLOT_WIDTH = SVG_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_HEIGHT = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;

export function ProgressOverTimeChartCard({
  snapshot,
  timeRange,
  isBn,
}: ProgressOverTimeChartCardProps) {
  const [lineMetric, setLineMetric] = useState<LineMetric>('cumulative');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = useMemo(
    () => buildProgressOverTimeSeries(snapshot, timeRange),
    [snapshot, timeRange]
  );

  // Filter valid points if accuracy mode selected
  const accuracyPoints = useMemo(
    () =>
      series
        .map((p, idx) => ({ ...p, origIdx: idx }))
        .filter((p) => p.dailyAccuracyPercent !== null),
    [series]
  );

  const hasCumulativeData = series.length > 0;
  const hasAccuracyData = accuracyPoints.length > 0;
  const hasChartData =
    lineMetric === 'cumulative' ? hasCumulativeData : hasAccuracyData;

  const maxY = useMemo(() => {
    if (lineMetric === 'accuracy') return 100;
    const peak = Math.max(0, ...series.map((p) => p.cumulativeCompletedUnits));
    return Math.max(4, Math.ceil(peak * 1.15));
  }, [lineMetric, series]);

  const yTicks =
    lineMetric === 'accuracy'
      ? [100, 75, 50, 25, 0]
      : [maxY, Math.round(maxY * 0.66), Math.round(maxY * 0.33), 0];

  const getX = (index: number, count: number) => {
    if (count <= 1) return PAD_LEFT + PLOT_WIDTH / 2;
    return PAD_LEFT + (index / (count - 1)) * PLOT_WIDTH;
  };

  const getY = (val: number) => {
    const ratio = Math.min(1, Math.max(0, val / Math.max(1, maxY)));
    return PAD_TOP + PLOT_HEIGHT - ratio * PLOT_HEIGHT;
  };

  const renderedPoints = useMemo(() => {
    if (lineMetric === 'cumulative') {
      return series.map((d, i) => ({
        datum: d,
        x: getX(i, series.length),
        y: getY(d.cumulativeCompletedUnits),
        val: d.cumulativeCompletedUnits,
      }));
    }
    return accuracyPoints.map((d, i) => ({
      datum: d,
      x: getX(i, accuracyPoints.length),
      y: getY(d.dailyAccuracyPercent ?? 0),
      val: d.dailyAccuracyPercent ?? 0,
    }));
  }, [lineMetric, series, accuracyPoints, maxY]);

  const linePath = useMemo(() => {
    if (renderedPoints.length === 0) return '';
    return renderedPoints
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [renderedPoints]);

  const areaPath = useMemo(() => {
    if (renderedPoints.length === 0) return '';
    const first = renderedPoints[0]!;
    const last = renderedPoints[renderedPoints.length - 1]!;
    const bottomY = PAD_TOP + PLOT_HEIGHT;
    return `${linePath} L ${last.x.toFixed(1)} ${bottomY} L ${first.x.toFixed(1)} ${bottomY} Z`;
  }, [linePath, renderedPoints]);

  const activePoint =
    hoveredIdx !== null && renderedPoints[hoveredIdx]
      ? renderedPoints[hoveredIdx]
      : renderedPoints.length > 0
        ? renderedPoints[renderedPoints.length - 1]
        : null;

  const activeDatum: ProgressLineDatum | null = activePoint?.datum ?? null;

  // Pick up to 6 readable X-axis labels
  const xLabelIndices = useMemo(() => {
    const n = renderedPoints.length;
    if (n === 0) return [];
    if (n <= 6) return renderedPoints.map((_, i) => i);
    const step = Math.ceil((n - 1) / 5);
    const idxs: number[] = [];
    for (let i = 0; i < n; i += step) idxs.push(i);
    if (idxs[idxs.length - 1] !== n - 1) idxs.push(n - 1);
    return idxs;
  }, [renderedPoints]);

  return (
    <section
      aria-labelledby="chart-progress-over-time-title"
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="chart-progress-over-time-title"
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
          >
            {isBn ? 'সময়ের সাথে শেখার অগ্রগতি' : 'Learning Progress Over Time'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {lineMetric === 'cumulative'
              ? isBn
                ? 'ক্রমবর্ধমান সম্পন্ন পাঠ ও অনুশীলন সেশন'
                : 'Cumulative completed lessons & practice sessions'
              : isBn
                ? 'প্রতিদিনের অনুশীলনের নির্ভুলতার ধারা (%)'
                : 'Daily practice accuracy trend (%)'}
          </p>
        </div>

        <div
          role="group"
          aria-label={isBn ? 'গ্রাফের ধরন' : 'Trend metric'}
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0D131A]"
        >
          <button
            type="button"
            onClick={() => {
              setLineMetric('cumulative');
              setHoveredIdx(null);
            }}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              lineMetric === 'cumulative'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {isBn ? 'ক্রমবর্ধমান অগ্রগতি' : 'Cumulative'}
          </button>
          <button
            type="button"
            onClick={() => {
              setLineMetric('accuracy');
              setHoveredIdx(null);
            }}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
              lineMetric === 'accuracy'
                ? 'bg-white text-emerald-700 shadow-xs dark:bg-[#18222E] dark:text-emerald-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {isBn ? 'নির্ভুলতা %' : 'Accuracy %'}
          </button>
        </div>
      </div>

      {/* Live Value / Hover Readout */}
      <div className="mt-4 flex min-h-6 items-center justify-end">
        {activeDatum && activePoint ? (
          <div className="inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs dark:border-slate-700 dark:bg-[#18222E]">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {activeDatum.fullLabel}
            </span>
            <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
              {lineMetric === 'cumulative'
                ? `${activePoint.val} ${isBn ? 'মোট সম্পন্ন ইউনিট' : 'total completed'}`
                : `${activePoint.val}%`}
            </span>
            {lineMetric === 'cumulative' ? (
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                +{activeDatum.completedLessonsCount} {isBn ? 'পাঠ' : 'lessons'} · +
                {activeDatum.sessionsCount} {isBn ? 'সেশন' : 'sessions'}
              </span>
            ) : (
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                {activeDatum.attemptsCount} {isBn ? 'চেষ্টা' : 'attempts'}
              </span>
            )}
          </div>
        ) : null}
      </div>

      {/* Responsive SVG Area/Line Chart */}
      <div className="relative mt-2 w-full">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="h-64 w-full overflow-visible sm:h-72"
          role="img"
          aria-label="Learning progress over time chart"
        >
          <defs>
            <linearGradient id="orvyProgressAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Ticks */}
          {yTicks.map((tick, idx) => {
            const y = getY(tick);
            return (
              <g key={idx}>
                <line
                  x1={PAD_LEFT}
                  x2={SVG_WIDTH - PAD_RIGHT}
                  y1={y}
                  y2={y}
                  strokeDasharray="4 4"
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <text
                  x={PAD_LEFT - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[11px] font-medium tabular-nums dark:fill-slate-500"
                >
                  {lineMetric === 'accuracy' ? `${tick}%` : tick}
                </text>
              </g>
            );
          })}

          {hasChartData && (
            <>
              {/* Subtle Area Fill */}
              {renderedPoints.length > 1 && (
                <path d={areaPath} fill="url(#orvyProgressAreaGrad)" />
              )}

              {/* Crisp Trend Line */}
              {renderedPoints.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="stroke-emerald-700 dark:stroke-emerald-500"
                />
              )}

              {/* Hover Crosshair */}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={PAD_TOP}
                  y2={PAD_TOP + PLOT_HEIGHT}
                  strokeDasharray="3 3"
                  className="stroke-emerald-600/50 dark:stroke-emerald-400/50"
                />
              )}

              {/* Interactive Data Points + Wide Hit Targets */}
              {renderedPoints.map((pt, idx) => {
                const isSelected = activePoint?.x === pt.x && activePoint?.y === pt.y;
                const hasDailyEvent =
                  pt.datum.sessionsCount > 0 || pt.datum.completedLessonsCount > 0;

                return (
                  <g key={pt.datum.key}>
                    {(isSelected || hasDailyEvent || renderedPoints.length <= 15) && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 5.5 : 3.5}
                        className={`${
                          isSelected
                            ? 'fill-emerald-700 stroke-white stroke-2 dark:fill-emerald-400 dark:stroke-[#111821]'
                            : 'fill-emerald-700 dark:fill-emerald-500'
                        }`}
                      />
                    )}
                    <rect
                      x={
                        pt.x -
                        Math.max(10, PLOT_WIDTH / Math.max(2, renderedPoints.length * 2))
                      }
                      y={PAD_TOP}
                      width={Math.max(
                        20,
                        PLOT_WIDTH / Math.max(1, renderedPoints.length)
                      )}
                      height={PLOT_HEIGHT}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onClick={() => setHoveredIdx(idx)}
                    />
                  </g>
                );
              })}

              {/* X-Axis Labels */}
              {xLabelIndices.map((idx) => {
                const pt = renderedPoints[idx]!;
                return (
                  <text
                    key={pt.datum.key}
                    x={pt.x}
                    y={SVG_HEIGHT - 8}
                    textAnchor="middle"
                    className="fill-slate-400 text-[11px] font-medium dark:fill-slate-500"
                  >
                    {pt.datum.label}
                  </text>
                );
              })}
            </>
          )}
        </svg>

        {/* Clean Empty Chart Overlay */}
        {!hasChartData && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-4">
            <span className="rounded-lg border border-slate-200 bg-white/95 px-4 py-2 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-[#111821]/95 dark:text-slate-400">
              {lineMetric === 'accuracy'
                ? isBn
                  ? 'এখনো কোনো নির্ভুলতা সেশন রেকর্ড হয়নি'
                  : 'No timed/quiz accuracy sessions recorded yet'
                : isBn
                  ? 'এখনো কোনো সময়ের অগ্রগতির রেকর্ড নেই'
                  : 'Complete a lesson or practice session to populate this timeline'}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
