import React, { useEffect, useMemo, useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { UserProfile } from '../types';
import { ArrowRight, BadgeCheck, Bookmark, Search, SlidersHorizontal } from 'lucide-react';

interface DiscoverCreatorsViewProps {
  onViewProfile: (creator: UserProfile) => void;
  onSendBrief?: (creator: UserProfile) => void;
}

const DISCOVER_CATEGORIES = [
  'All',
  'Lifestyle',
  'Fitness',
  'Tech',
  'Food',
  'Travel',
  'Fashion',
  'Education',
  'Business',
];

export const DiscoverCreatorsView: React.FC<DiscoverCreatorsViewProps> = ({
  onViewProfile,
  onSendBrief,
}) => {
  const { creators, isLoadingData } = useMarketplace();
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [bookmarked, setBookmarked] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('hn_saved_creators');
      if (saved) setBookmarked(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleBookmark = (id: string) => {
    setBookmarked((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem('hn_saved_creators', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const cities = useMemo(() => {
    const set = new Set<string>();
    creators.forEach((c) => {
      if (c.city && c.city.trim()) set.add(c.city.trim());
    });
    return ['All', ...Array.from(set)];
  }, [creators]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return creators.filter((c) => {
      const matchesQuery =
        !q ||
        (c.name || '').toLowerCase().includes(q) ||
        (c.handle || '').toLowerCase().includes(q) ||
        (c.niche || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q);
      const matchesCat =
        selectedCat === 'All' || (c.niche || '').toLowerCase().includes(selectedCat.toLowerCase());
      const matchesCity =
        cityFilter === 'All' || (c.city || '').toLowerCase() === cityFilter.toLowerCase();
      return matchesQuery && matchesCat && matchesCity;
    });
  }, [creators, query, selectedCat, cityFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      {/* Top header row matching Screen 2 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
            Discover Creators
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Find the perfect creators for your brand
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by username..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>

            {showFilters && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-3.5 shadow-md z-20 space-y-2.5">
                <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                  City / Location
                  <select
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                  >
                    {cities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => { setCityFilter('All'); setSelectedCat('All'); setQuery(''); setShowFilters(false); }}
                  className="w-full py-1.5 rounded-lg border border-[var(--border-primary)] text-[11px] font-semibold text-[var(--text-secondary)] cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category pill row matching Screen 2 */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
        {DISCOVER_CATEGORIES.map((cat) => {
          const active = selectedCat === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer shrink-0 ${
                active
                  ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-primary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Creator Grid matching Screen 2 */}
      {isLoadingData ? (
        <div className="py-12 text-center text-xs text-[var(--text-muted)]">Loading creators...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-12 text-center">
          <p className="text-sm font-bold text-[var(--text-primary)]">No creators found</p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Try adjusting your search or category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((creator) => {
            const isSaved = bookmarked.includes(creator.id);
            return (
              <div
                key={creator.id}
                className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)]/90 backdrop-blur-sm p-5 flex flex-col justify-between card-motion"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3.5">
                    <div className="w-16 h-16 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card-subtle)] overflow-hidden flex items-center justify-center shrink-0">
                      {creator.avatarUrl ? (
                        <img
                          src={creator.avatarUrl}
                          alt={creator.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-lg font-black text-[var(--text-primary)]">
                          {(creator.name || 'C').charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleBookmark(creator.id)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark creator'}
                      className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isSaved ? 'var(--text-primary)' : 'none'}
                      />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-[var(--text-primary)] truncate font-['Archivo']">
                      {creator.name}
                    </h3>
                    {creator.isVerified && (
                      <BadgeCheck className="w-4 h-4 text-[var(--verified-blue)] shrink-0" />
                    )}
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                    {creator.followers || 'Growing'} • {creator.niche || 'Creator'}
                    {creator.city ? ` • ${creator.city}` : ''}
                  </p>

                  <p className="text-xs text-[var(--text-muted)] mt-2 line-clamp-2 min-h-[2rem]">
                    {creator.bio || creator.handle || 'Ready for direct brand collaborations.'}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--border-primary)] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewProfile(creator)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  {onSendBrief && (
                    <button
                      type="button"
                      onClick={() => onSendBrief(creator)}
                      className="py-2 px-3 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Invite
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
