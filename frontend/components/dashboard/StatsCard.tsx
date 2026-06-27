import clsx from 'clsx';
import { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string | number;
  icon:  string | LucideIcon;
  color: 'indigo' | 'emerald' | 'rose' | 'amber';
}

const colorMap = {
  indigo: { bg: 'bg-indigo-500/10',  text: 'text-indigo-600 dark:text-indigo-400',  border: 'border-indigo-500/20' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/20' },
  amber:  { bg: 'bg-amber-500/10',   text: 'text-amber-600 dark:text-amber-400',   border: 'border-amber-500/20'  },
  rose:   { bg: 'bg-rose-500/10',    text: 'text-rose-600 dark:text-rose-400',    border: 'border-rose-500/20'   },
};

export default function StatsCard({ label, value, icon: Icon, color }: Props) {
  const c = colorMap[color];
  return (
    <div className="bg-[hsl(var(--card))] rounded-[2.5rem] p-6 lg:p-8 flex items-center gap-5 border border-[hsl(var(--border))] shadow-premium hover:shadow-xl hover:-translate-y-1 transition-all duration-500 group">
      <div className={clsx('w-14 lg:w-16 h-14 lg:h-16 rounded-3xl flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-110 shadow-sm border p-4', c.bg, c.border, c.text)}>
        {typeof Icon === 'string' ? <span className="text-2xl">{Icon}</span> : <Icon className="w-full h-full" />}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] lg:text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest leading-none mb-2">{label}</p>
        <p className={clsx('text-xl lg:text-2xl font-black font-display tracking-tight truncate leading-none', c.text)}>{value}</p>
      </div>
    </div>
  );
}

