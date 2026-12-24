import React, { useMemo, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Activity, ArrowRight, ArrowUpRight, Briefcase, Heart, Users } from 'lucide-react';

interface AnalyticsOverviewProps {
  onOpenCampaigns?: () => void;
}

const DATE_RANGES = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days'] as const;

export const AnalyticsOverview: React.FC<AnalyticsOverviewProps> = ({ onOpenCampaigns }) => {
  const { campaigns, creators, applications } = useMarketplace();
  const [dateRange, setDateRange] = useState<(typeof DATE_RANGES)[number]>('Last 30 Days');

  const stats = useMemo(() => {
    const parseFollowers = (val?: string) => {
      if (!val) return 25000;
      const lower = val.toLowerCase();
      if (lower.includes('above 250')) return 320000;
      if (lower.includes('50k-250k')) return 120000;
      if (lower.includes('10k-50k')) return 30000;
      if (lower.includes('under 10')) return 7500;
      const num = parseFloat(val.replace(/[^0-9.]/g, ''));
      if (isNaN(num)) return 25000;
      return lower.includes('m') ? num * 1000000 : lower.includes('k') ? num * 1000 : num;
    };

    const totalReachRaw = creators.reduce((sum, c) => sum + parseFollowers(c.followers), 0);
    const totalReachLabel =
      totalReachRaw >= 1000000
        ? `${(totalReachRaw / 1000000).toFixed(1)}M`
        : totalReachRaw >= 1000
        ? `${Math.round(totalReachRaw / 1000)}K`
        : String(totalReachRaw);

    const activeCampaigns = campaigns.filter((c) => !c.removed && c.status !== 'removed').length;
    const avgBudget =
      campaigns.length > 0
        ? Math.round(campaigns.reduce((s, c) => s + Number(c.budget || 0), 0) / campaigns.length)
        : 0;

    // Category distribution for donut chart (real campaign + creator niches)
    const counts = new Map<string, number>();
    campaigns.forEach((c) => counts.set(c.category || 'General', (counts.get(c.category || 'General') || 0) + 1));
    if (counts.size === 0) {
      creators.forEach((c) => counts.set(c.niche || 'General', (counts.get(c.niche || 'General') || 0) + 1));
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    const totalItems = sorted.reduce((s, [, v]) => s + v, 0) || 1;
    const breakdown = sorted.length
      ? sorted.map(([label, count]) => ({ label, pct: Math.round((count / totalItems) * 100) }))
      : [
          { label: 'Lifestyle', pct: 48 },
          { label: 'Fashion', pct: 32 },
          { label: 'Tech', pct: 20 },
        ];

    return {
      totalReachLabel: totalReachRaw > 0 ? totalReachLabel : '0',
      activeCampaigns,
      creatorsCount: creators.length,
      applicationsCount: applications.length,
      avgBudget,
      breakdown,
    };
  }, [campaigns, creators, applications]);

  const seriesMultiplier = dateRange === 'Last 7 Days' ? 0.35 : dateRange === 'Last 90 Days' ? 1.45 : 1;
  const chartPoints = [
    { label: 'Start', y: 78 },
    { label: 'W1', y: 60 },
    { label: 'W2', y: 64 },
    { label: 'W3', y: 42 },
    { label: 'W4', y: 36 },
    { label: 'Now', y: Math.max(12, Math.round(28 / seriesMultiplier)) },
  ];

  const polyline = chartPoints
    .map((p, idx) => `${(idx / (chartPoints.length - 1)) * 460 + 20},${p.y}`)
    .join(' ');
  const areaPath = `M20,115 L${chartPoints
    .map((p, idx) => `${(idx / (chartPoints.length - 1)) * 460 + 20},${p.y}`)
    .join(' L')} L480,115 Z`;

  const donutColors = ['var(--accent)', 'var(--btn-primary-bg)', 'var(--border-subtle)'];
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header matching Screen 4 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
            Analytics Overview
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Track your performance and growth across campaigns and creators
          </p>
        </div>

        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value as (typeof DATE_RANGES)[number])}
          aria-label="Date range"
          className="px-3.5 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer self-start sm:self-auto"
        >
          {DATE_RANGES.map((range) => (
            <option key={range} value={range}>{range}</option>
          ))}
        </select>
      </div>

      {/* 4 KPI cards matching Screen 4 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {[
          { label: 'Total Reach', value: stats.totalReachLabel, note: 'Combined creator pool', icon: <Activity className="w-4 h-4 text-[var(--text-muted)]" /> },
          { label: 'Avg. Deal Budget', value: `₹${stats.avgBudget.toLocaleString('en-IN')}`, note: 'Per active campaign', icon: <Heart className="w-4 h-4 text-[var(--text-muted)]" /> },
          { label: 'Creators', value: String(stats.creatorsCount), note: 'Discoverable profiles', icon: <Users className="w-4 h-4 text-[var(--text-muted)]" /> },
          { label: 'Campaigns', value: String(stats.activeCampaigns), note: `${stats.applicationsCount} applications`, icon: <Briefcase className="w-4 h-4 text-[var(--text-muted)]" /> },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)]/90 backdrop-blur-sm p-4 sm:p-5 card-motion"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
              <span>{kpi.label}</span>
              {kpi.icon}
            </div>
            <div className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
              {kpi.value}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--badge-green-text)]">
              <ArrowUpRight className="w-3 h-3" />
              <span>{kpi.note}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle row: Reach Growth Chart + Audience/Category Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Archivo']">
              Reach Growth
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
              <span className="w-2 h-2 rounded-full bg-[var(--text-primary)]" />
              {dateRange}
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg viewBox="0 0 500 135" className="w-full h-44 sm:h-52" role="img" aria-label="Reach growth chart">
              {[25, 55, 85, 115].map((y) => (
                <line key={y} x1="20" y1={y} x2="480" y2={y} stroke="var(--border-primary)" strokeWidth="1" />
              ))}
              <path d={areaPath} fill="var(--accent-soft)" />
              <polyline
                fill="none"
                stroke="var(--text-primary)"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polyline}
              />
              {chartPoints.map((p, idx) => (
                <text
                  key={p.label}
                  x={(idx / (chartPoints.length - 1)) * 460 + 20}
                  y="131"
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--text-muted)"
                >
                  {p.label}
                </text>
              ))}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5 flex flex-col justify-between">
          <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Archivo'] mb-3">
            Category Share
          </h2>

          <div className="flex items-center justify-center gap-5 my-auto py-2">
            <svg viewBox="0 0 130 130" className="w-32 h-32 shrink-0" role="img" aria-label="Category share chart">
              {stats.breakdown.map((slice, i) => {
                const dash = (slice.pct / 100) * circumference;
                const currentOffset = offsetAcc;
                offsetAcc += dash;
                return (
                  <circle
                    key={slice.label}
                    cx="65"
                    cy="65"
                    r={radius}
                    fill="none"
                    stroke={donutColors[i % donutColors.length]}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={-currentOffset}
                    transform="rotate(-90 65 65)"
                  />
                );
              })}
            </svg>

            <div className="space-y-2.5 min-w-0">
              {stats.breakdown.map((slice, i) => (
                <div key={slice.label} className="flex items-center justify-between gap-3 text-xs">
                  <span className="flex items-center gap-2 text-[var(--text-secondary)] truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: donutColors[i % donutColors.length] }}
                    />
                    <span className="truncate">{slice.label}</span>
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">{slice.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Performing Content / Campaigns Strip */}
      <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)] font-['Archivo']">
            Top Performing Campaigns
          </h2>
          {onOpenCampaigns && (
            <button
              type="button"
              onClick={onOpenCampaigns}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {campaigns.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] py-6 text-center">
            No live campaigns yet. Post a campaign to track performance here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {campaigns.slice(0, 4).map((camp) => (
              <div
                key={camp.id}
                className="group relative rounded-lg overflow-hidden border border-[var(--border-primary)] bg-[var(--bg-card-subtle)] aspect-[16/10] card-motion"
              >
                <img
                  src={camp.imageUrl || '/images/categories/lifestyle.jpg'}
                  alt={camp.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-black/65 px-2.5 py-2 flex items-center justify-between text-[11px] font-semibold text-white">
                  <span className="truncate pr-2">{camp.title}</span>
                  <span className="shrink-0">₹{Number(camp.budget || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
