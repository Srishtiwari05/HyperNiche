import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Home,
  MessageSquare,
  Settings,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

export type AppNavTab =
  | 'browse'
  | 'creators'
  | 'my-campaigns'
  | 'analytics'
  | 'managed-growth'
  | 'affiliates'
  | 'applications'
  | 'messages'
  | 'profile';

interface SidebarNavProps {
  currentTab: AppNavTab;
  onSelectTab: (tab: AppNavTab) => void;
  unreadMessagesCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isBusiness: boolean;
}

export const HypernicheLogoMark: React.FC = () => (
  <span className="inline-flex items-center gap-2 select-none">
    <span className="w-6 h-6 rounded-md bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] flex items-center justify-center font-black text-sm leading-none">
      H
    </span>
    <span className="text-[17px] font-black tracking-tight text-[var(--text-primary)] font-['Archivo'] leading-none">
      Hyperniche
    </span>
  </span>
);

export const SidebarNav: React.FC<SidebarNavProps> = ({
  currentTab,
  onSelectTab,
  unreadMessagesCount,
  mobileOpen,
  onCloseMobile,
  isBusiness,
}) => {
  const navItems: Array<{ key: AppNavTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { key: 'browse', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { key: 'creators', label: isBusiness ? 'Creators' : 'Deals', icon: <Users className="w-4 h-4" /> },
    {
      key: isBusiness ? 'my-campaigns' : 'applications',
      label: 'Campaigns',
      icon: <Briefcase className="w-4 h-4" />,
    },
    { key: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'managed-growth', label: 'Managed Growth', icon: <TrendingUp className="w-4 h-4" /> },
    {
      key: 'messages',
      label: 'Messages',
      icon: <MessageSquare className="w-4 h-4" />,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
    },
    { key: 'profile', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const handleSelect = (tab: AppNavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarBody = (
    <div className="flex flex-col h-full justify-between px-4 py-5 bg-[var(--bg-primary)] border-r border-[var(--border-primary)]">
      <div>
        <div className="flex items-center justify-between px-2 mb-7">
          <button
            type="button"
            onClick={() => handleSelect('browse')}
            className="cursor-pointer focus:outline-none"
          >
            <HypernicheLogoMark />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden p-1 text-[var(--text-secondary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Primary sidebar navigation">
          {navItems.map((item) => {
            const active = currentTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelect(item.key)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-semibold cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-card-subtle)] text-[var(--text-primary)] font-bold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-subtle)]/60 hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className={active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#DC2626] text-white text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Managed Growth Upgrade Card matching reference */}
      <div className="mt-6 pt-4 border-t border-[var(--border-primary)]">
        <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-3.5">
          <div className="text-xs font-bold text-[var(--text-primary)] leading-snug">
            Upgrade to Managed Growth
          </div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-relaxed">
            Let us handle your marketing.
          </p>
          <button
            type="button"
            onClick={() => handleSelect('managed-growth')}
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] px-3 py-2 text-xs font-semibold cursor-pointer"
          >
            <span>Explore Plans</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent fixed left sidebar (stays visible on scroll) */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-[228px] overflow-y-auto">
        {sidebarBody}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[var(--modal-overlay)]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[250px] max-w-[82vw] h-full shadow-lg">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
};
