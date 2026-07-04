// Radar Chart Component for skill visualization

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { GlassCard } from '../layout/GlassCard';

interface SkillRadarChartProps {
  data: Array<{
    name: string;
    value: number;
    fullMark: number;
  }>;
  color?: string;
  title?: string;
}

export function SkillRadarChart({ data, color = '#06b6d4', title }: SkillRadarChartProps) {
  return (
    <GlassCard className="p-6">
      {title && (
        <h3 className="text-lg font-semibold text-text-primary mb-4">{title}</h3>
      )}
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis
              dataKey="name"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 'auto']}
              tick={{ fill: '#64748b', fontSize: 10 }}
            />
            <Radar
              name="Skill Level"
              dataKey="value"
              stroke={color}
              fill={color}
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(18, 18, 26, 0.9)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                backdropFilter: 'blur(10px)',
              }}
              labelStyle={{ color: '#f8fafc' }}
              itemStyle={{ color }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

interface XpLineChartProps {
  data: Array<{
    date: string;
    xp: number;
  }>;
  color?: string;
  title?: string;
}

export function XpLineChart({ data, color = '#06b6d4', title }: XpLineChartProps) {
  return (
    <GlassCard className="p-6">
      {title && (
        <h3 className="text-lg font-semibold text-text-primary mb-4">{title}</h3>
      )}
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis
              dataKey="name"
              tick={{ fill: '#94a3b8', fontSize: 12 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 'auto']}
              tick={{ fill: '#64748b', fontSize: 10 }}
            />
            <Radar
              name="Skill Level"
              dataKey="value"
              stroke={color}
              fill={color}
              fillOpacity={0.3}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
