import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { ArrowRight, BadgeCheck, Bookmark, Play, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { UserProfile } from '../types';

interface HeroProps {
  onPostCampaign?: () => void;
  onBrowseCreators?: () => void;
  onSeeOpenDeals?: () => void;
  onBrowseCategories?: () => void;
  onViewProfile?: (creator: UserProfile) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onPostCampaign,
  onBrowseCreators,
  onSeeOpenDeals,
  onBrowseCategories,
  onViewProfile,
}) => {
  const { userProfile } = useAuth();
  const { campaigns, creators } = useMarketplace();
  const role = userProfile?.role || 'creator';
  const isBusiness = role === 'business';

  const featuredCreators = creators.slice(0, 10);

  return (
    <section className="bg-[var(--bg-primary)] border-b border-[var(--border-primary)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left column matching Screen 1 */}
          <div className="lg:col-span-6 motion-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-primary)] mb-5">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              <span>{isBusiness ? 'Hire proven creators' : 'Find paid brand deals'}</span>
              <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black leading-[1.06] tracking-tight text-[var(--text-primary)] font-['Archivo']">
              {isBusiness ? (
                <>
                  Get your product in front of the{' '}
                  <span className="text-[var(--accent)]">right audience.</span>
                </>
              ) : (
                <>
                  Turn your audience into{' '}
                  <span className="text-[var(--accent)]">paid collaborations.</span>
                </>
              )}
            </h1>

            <p className="mt-4 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed max-w-lg">
              {isBusiness
                ? 'Discover specialized creators, review authentic pitches, and manage collaborations — all in one place.'
                : 'Browse verified brand campaigns, pitch your creative angle, and manage deals directly with zero agency cut.'}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {isBusiness ? (
                <>
                  <button
                    type="button"
                    onClick={onPostCampaign}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    <span>Post a Campaign</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onBrowseCreators}
                    className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Browse Creators
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onSeeOpenDeals}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    <span>See Open Deals</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onBrowseCategories}
                    className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Browse Categories
                  </button>
                </>
              )}
            </div>

            {/* 3 Stat Cards matching Screen 1 */}
            <div className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3 max-w-lg">
              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] px-3 py-3 flex items-center gap-2.5">
                <Play className="w-4 h-4 text-[var(--text-secondary)] shrink-0 hidden sm:block" />
                <div>
                  <div className="text-base sm:text-lg font-black text-[var(--text-primary)] leading-none">
                    {campaigns.length > 0 ? `${campaigns.length}+` : '0'}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-[var(--text-muted)] mt-1 leading-tight">
                    Active Campaigns
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] px-3 py-3 flex items-center gap-2.5">
                <Users className="w-4 h-4 text-[var(--text-secondary)] shrink-0 hidden sm:block" />
                <div>
                  <div className="text-base sm:text-lg font-black text-[var(--text-primary)] leading-none">
                    {creators.length > 0 ? `${creators.length}+` : '0'}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-[var(--text-muted)] mt-1 leading-tight">
                    Creators
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] px-3 py-3 flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[var(--text-secondary)] shrink-0 hidden sm:block" />
                <div>
                  <div className="text-base sm:text-lg font-black text-[var(--text-primary)] leading-none">
                    100%
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-[var(--text-muted)] mt-1 leading-tight">
                    Trusted Platform
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Large high-res creator photograph with subtle solid layered cream cards */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none pt-3 pr-3 pb-4">
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-0 right-0 bottom-7 left-10 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-primary)]"
              />
              <div className="relative rounded-2xl overflow-hidden border border-[var(--border-primary)] bg-[var(--bg-card)] aspect-[4/3] sm:aspect-[5/4] shadow-md">
                <img
                  src="/images/fashion.jpg"
                  alt="Featured Indian creator on Hyperniche"
                  className="w-full h-full object-cover object-top hero-photo-motion"
                />
              </div>

              {/* Floating commercial thumbnail cards for rich editorial depth */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -left-4 top-8 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-2 shadow-md hero-card-float-alt">
                <img
                  src="/images/arjun-tech.jpg"
                  alt="Tech creator campaign"
                  className="w-10 h-10 rounded-lg object-cover shrink-0"
                />
                <div className="pr-2">
                  <div className="text-[11px] font-bold text-[var(--text-primary)] leading-tight">Tech & SaaS</div>
                  <div className="text-[10px] text-[var(--text-muted)]">High-ROI shoots</div>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 absolute -left-2 bottom-10 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-2 shadow-md hero-card-float">
                <img
                  src="/images/ritu-culinary.jpg"
                  alt="Culinary creator campaign"
                  className="w-10 h-10 rounded-lg object-cover shrink-0"
                />
                <div className="pr-2">
                  <div className="text-[11px] font-bold text-[var(--text-primary)] leading-tight">Food & D2C</div>
                  <div className="text-[10px] text-[var(--text-muted)]">Brand launches</div>
                </div>
              </div>

              <div className="absolute bottom-2 right-2 sm:bottom-8 sm:right-0 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] px-3.5 py-2.5 shadow-md flex items-center gap-2.5 hero-card-float">
                <TrendingUp className="w-4 h-4 text-[var(--text-primary)] shrink-0" />
                <div className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                  Grow Your Brand
                  <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
                    with Hyperniche
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Featured Creators strip right below hero matching Screen 1 */}
        {featuredCreators.length > 0 && (
          <div className="mt-10 pt-8 border-t border-[var(--border-primary)]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)] mb-1">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                  Featured Creators
                </div>
                <h2 className="text-2xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
                  Top creators on Hyperniche.
                </h2>
              </div>
              {onBrowseCreators && (
                <button
                  type="button"
                  onClick={onBrowseCreators}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer self-start md:self-auto"
                >
                  <span>View all creators</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="hero-marquee overflow-hidden py-1">
              <div className="hero-marquee-track">
                {[...featuredCreators, ...featuredCreators].map((creator, index) => (
                  <button
                    key={`${creator.id}-${index}`}
                    type="button"
                    onClick={() => onViewProfile?.(creator)}
                    className="w-[240px] shrink-0 text-left rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-4 cursor-pointer hover:-translate-y-1 hover:shadow-md hover:border-[var(--accent)]"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-12 h-12 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card-subtle)] overflow-hidden flex items-center justify-center shrink-0">
                        {creator.avatarUrl ? (
                          <img src={creator.avatarUrl} alt={creator.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-sm font-black text-[var(--text-primary)]">
                            {(creator.name || 'C').charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <Bookmark className="w-4 h-4 text-[var(--text-muted)]" />
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-bold text-[var(--text-primary)] truncate">{creator.name}</span>
                      {creator.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-[var(--verified-blue)] shrink-0" />}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {creator.followers || 'Verified'} • {creator.niche || 'Creator'}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
