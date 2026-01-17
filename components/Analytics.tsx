
import React from 'react';
import { BallEvent, MatchSettings } from '../types';
import { calculateInningsTotal } from '../logic/engine';

interface Props {
  events: BallEvent[];
  settings: MatchSettings;
}

const Analytics: React.FC<Props> = ({ events, settings }) => {
  // Group events by over
  const chartData: number[] = [0];
  let cumulative = 0;
  let legalCount = 0;

  events.forEach(e => {
    const isLegal = !e.extra || (e.extra.type !== 'WIDE' && e.extra.type !== 'NO_BALL');
    let r = e.runs;
    if (e.extra) {
      if (e.extra.type === 'WIDE' && settings.wideRule === 'RUN') r += 1;
      if (e.extra.type === 'NO_BALL' && settings.noBallRule === 'RUN') r += 1;
      r += e.extra.runs;
    }
    cumulative += r;
    if (isLegal) {
      legalCount++;
      if (legalCount % 6 === 0) {
        chartData.push(cumulative);
      }
    }
  });
  
  // Add partial over if exists
  if (legalCount % 6 !== 0) chartData.push(cumulative);

  const maxRuns = Math.max(...chartData, 10);
  const width = 300;
  const height = 150;
  const padding = 20;

  const points = chartData.map((runs, i) => {
    const x = padding + (i * (width - 2 * padding) / (chartData.length - 1 || 1));
    const y = height - padding - (runs * (height - 2 * padding) / maxRuns);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <h4 className="text-[10px] font-bold text-gray-400 uppercase mb-4 tracking-widest">Run Progress Graph</h4>
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map(p => (
            <line 
              key={p}
              x1={padding} y1={padding + p * (height - 2 * padding)} 
              x2={width - padding} y2={padding + p * (height - 2 * padding)}
              stroke="#f1f5f9" strokeWidth="1"
            />
          ))}
          {/* Path */}
          <polyline
            fill="none"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
          {/* Points */}
          {chartData.map((runs, i) => {
             const [x, y] = points.split(' ')[i].split(',');
             return <circle key={i} cx={x} cy={y} r="3" fill="#16a34a" />;
          })}
        </svg>
      </div>
      <div className="flex justify-between mt-2 text-[8px] font-bold text-gray-400 uppercase">
        <span>Start</span>
        <span>Over {Math.ceil(legalCount/6)}</span>
      </div>
    </div>
  );
};

export default Analytics;
