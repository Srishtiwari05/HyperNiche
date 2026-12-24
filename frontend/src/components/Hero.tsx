import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Handshake,
  Megaphone,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

interface HeroProps {
  onPostCampaign?: () => void;
  onBrowseCreators?: () => void;
  onSeeOpenDeals?: () => void;
  onBrowseCategories?: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onPostCampaign,
  onBrowseCreators,
  onSeeOpenDeals,
  onBrowseCategories,
}) => {
  const { userProfile } = useAuth();
  const { campaigns, creators } = useMarketplace();
  const role = userProfile?.role || 'creator';
  const isBusiness = role === 'business';

  const featuredCreator = creators[0];
  const featuredCampaign = campaigns[0];

  return (
    <section className="border-b border-[var(--border-primary)] bg-[var(--bg-primary)] py-10 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: editorial SaaS headline + actions */}
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>{isBusiness ? 'Hire proven creators' : 'Find paid brand deals'}</span>
            </div>

            <h1 className="max-w-2xl text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] tracking-tight text-[var(--text-primary)] font-black font-['Archivo']">
              {isBusiness ? (
                <>
                  Get your product in front of the{' '}
                  <span className="text-[var(--accent)]">right audience.</span>
                </>
              ) : (
                <>
                  Turn your audience into{' '}
                  <span className="text-[var(--accent)]">consistent income.</span>
                </>
              )}
            </h1>

            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              {isBusiness
                ? 'Discover specialized creators, review authentic pitches, and manage collaborations — all in one place.'
                : 'Browse open brand campaigns, pitch your creative angle, and manage deals directly with no middlemen.'}
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {isBusiness ? (
                <>
                  <button
                    onClick={onPostCampaign}
                    className="w-full sm:w-auto justify-center inline-flex items-center gap-2 rounded-lg bg-[var(--btn-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--btn-primary-text)] cursor-pointer"
                  >
                    <span>Post a Campaign</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={onBrowseCreators}
                    className="w-full sm:w-auto justify-center inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    Browse Creators
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={onSeeOpenDeals}
                    className="w-full sm:w-auto justify-center inline-flex items-center gap-2 rounded-lg bg-[var(--btn-primary-bg)] px-6 py-3 text-sm font-semibold text-[var(--btn-primary-text)] cursor-pointer"
                  >
                    <span>See Open Deals</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={onBrowseCategories}
                    className="w-full sm:w-auto justify-center inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    Browse Categories
                  </button>
                </>
              )}
            </div>

            {/* Clean KPI row using live platform counts */}
            <div className="mt-9 flex flex-wrap items-center gap-6 sm:gap-8 border-t border-[var(--border-primary)] pt-6">
              <div className="flex items-center gap-2.5">
                <Megaphone className="h-4 w-4 text-[var(--text-muted)]" />
                <div>
                  <div className="text-lg font-bold text-[var(--text-primary)] leading-none">
                    {campaigns.length > 0 ? `${campaigns.length}+` : 'Open'}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">Active Campaigns</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <TrendingUp className="h-4 w-4 text-[var(--text-muted)]" />
                <div>
                  <div className="text-lg font-bold text-[var(--text-primary)] leading-none">
                    {creators.length > 0 ? `${creators.length}+` : 'Curated'}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">Creators</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[var(--text-muted)]" />
                <div>
                  <div className="text-lg font-bold text-[var(--text-primary)] leading-none">Direct</div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">INR Deals & Chat</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: flat solid summary card powered by real data */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--border-primary)]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
                  {isBusiness ? 'Featured creator' : 'Featured campaign'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--badge-green-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--badge-green-text)]">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Active
                </span>
              </div>

              {isBusiness ? (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="h-12 w-12 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card-subtle)] flex items-center justify-center overflow-hidden shrink-0">
                      {featuredCreator?.avatarUrl ? (
                        <img
                          src={featuredCreator.avatarUrl}
                          alt={featuredCreator.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-bold text-[var(--text-primary)]">
                          {(featuredCreator?.name || 'C').charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {featuredCreator?.name || 'Creator Network'}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] truncate">
                        {featuredCreator?.niche || 'Multi-niche'}
                        {featuredCreator?.city ? ` • ${featuredCreator.city}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Audience</div>
                      <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        {featuredCreator?.followers || 'Verified'}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Live deals</div>
                      <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        {campaigns.length} open
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      {featuredCampaign?.title || 'Brand Collaborations'}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
                      {featuredCampaign?.description || 'Direct briefs from growing consumer brands across India.'}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Budget</div>
                      <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        {featuredCampaign?.budget
                          ? `₹${Number(featuredCampaign.budget).toLocaleString('en-IN')}`
                          : 'Transparent INR'}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Category</div>
                      <div className="text-sm font-bold text-[var(--text-primary)] mt-0.5 truncate">
                        {featuredCampaign?.category || 'All niches'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-5 space-y-2.5 border-t border-[var(--border-primary)] pt-4">
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                  <Handshake className="h-4 w-4 text-[var(--accent)] shrink-0" />
                  <span>Direct collaboration with zero agency cut</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                  <CheckCircle2 className="h-4 w-4 text-[var(--accent)] shrink-0" />
                  <span>Free during pilot • Managed Growth optional</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
