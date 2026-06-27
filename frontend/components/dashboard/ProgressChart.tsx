'use client';

import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Layout } from 'lucide-react';

interface Progress {
  course:               { title: string };
  completionPercentage: number;
  isCompleted:          boolean;
}

interface Props {
  progresses: Progress[];
}

export default function ProgressChart({ progresses }: Props) {
  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="bg-[hsl(var(--card))] rounded-[2.5rem] p-8 border border-[hsl(var(--border))] shadow-premium">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">Learning Curve</h2>
          <p className="text-xs font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-1">Acquisition Progress</p>
        </div>
        <div className="w-10 h-10 bg-[hsl(var(--muted))] rounded-xl flex items-center justify-center text-[hsl(var(--muted-foreground))]">
          <Layout className="w-5 h-5" />
        </div>
      </div>

      {!progresses?.length ? (
        <div className="h-64 flex items-center justify-center text-[hsl(var(--muted-foreground))] text-sm bg-[hsl(var(--muted))]/50 rounded-3xl border-2 border-dashed border-[hsl(var(--border))]">
          No learning data yet.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="20%"
            outerRadius="90%"
            data={progresses.slice(0, 5).map((p, i) => ({
              name: p.course?.title?.length > 15 ? p.course.title.slice(0, 15) + '…' : p.course?.title ?? 'Course',
              value: p.completionPercentage ?? 0,
              fill: COLORS[i % COLORS.length]
            }))}
            startAngle={180}
            endAngle={-180}
          >
            <RadialBar
              dataKey="value"
              cornerRadius={8}
              label={{ position: 'insideStart', fill: '#fff', fontSize: 10, fontWeight: 900 }}
            />
            <Tooltip
              formatter={(value: number) => [`${value}%`, 'Proficiency']}
              contentStyle={{ 
                background: 'hsl(var(--card))', 
                border: '1px solid hsl(var(--border))', 
                borderRadius: 16, 
                fontSize: 12, 
                fontWeight: 700, 
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                color: 'hsl(var(--foreground))'
              }}
              itemStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Legend
              iconSize={8}
              iconType="circle"
              layout="vertical"
              verticalAlign="middle"
              align="right"
              wrapperStyle={{ 
                fontSize: 10, 
                fontWeight: 800, 
                textTransform: 'uppercase', 
                color: 'hsl(var(--muted-foreground))', 
                letterSpacing: '0.05em' 
              }}
            />
          </RadialBarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
