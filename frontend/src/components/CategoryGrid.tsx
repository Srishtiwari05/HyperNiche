import React from 'react';
import { CATEGORIES } from '../config/categories';
import { useMarketplace } from '../context/MarketplaceContext';
import { X } from 'lucide-react';

interface CategoryGridProps {
  id?: string;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ id }) => {
  const { selectedCategory, setSelectedCategory } = useMarketplace();

  const handleTileClick = (catName: string) => {
    setSelectedCategory(selectedCategory === catName ? null : catName);
  };

  return (
    <section id={id} className="py-6 border-b border-[var(--border-primary)] bg-[var(--bg-card)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-[var(--text-primary)] font-['Archivo']">
              Filter by category
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Narrow creators and campaigns by niche
            </p>
          </div>

          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-primary)] cursor-pointer"
            >
              <span>Clear: {selectedCategory}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border cursor-pointer shrink-0 ${
              !selectedCategory
                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-primary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All
          </button>

          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.id}
                onClick={() => handleTileClick(cat.name)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                    : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-primary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
