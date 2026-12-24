import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { ThemeToggle } from './ThemeToggle';
import { RoleSwitchModal } from './RoleSwitchModal';
import { VerificationBadge } from './VerificationBadge';
import { AppNavTab, HypernicheLogoMark } from './SidebarNav';
import { ArrowRightLeft, LogOut, Menu, PlusCircle } from 'lucide-react';
import { UserRole } from '../types';

interface HeaderProps {
  currentTab: AppNavTab;
  setCurrentTab: (tab: AppNavTab) => void;
  onOpenCreateCampaign?: () => void;
  onOpenProfile?: () => void;
  onOpenMessages?: () => void;
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  onOpenCreateCampaign,
  onOpenProfile,
  onOpenMobileMenu,
}) => {
  const { userProfile, signOut, hasRoleProfile, switchActiveRole } = useAuth();
  const { reloadMarketplace } = useMarketplace();

  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [switchTargetRole, setSwitchTargetRole] = useState<UserRole>('creator');

  const role = userProfile?.role || 'creator';
  const targetRole: UserRole = role === 'business' ? 'creator' : 'business';

  const handleRoleSwitchClick = async () => {
    if (hasRoleProfile(targetRole)) {
      await switchActiveRole(targetRole);
      await reloadMarketplace();
      setCurrentTab('browse');
    } else {
      setSwitchTargetRole(targetRole);
      setIsRoleModalOpen(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-[var(--header-bg)]/85 backdrop-blur-md border-b border-[var(--border-primary)]">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: mobile menu trigger + mobile brand mark; desktop shows subtle role pill */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={onOpenMobileMenu}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('browse')}
              className="lg:hidden cursor-pointer focus:outline-none"
            >
              <HypernicheLogoMark />
            </button>

            <span className="hidden lg:inline-flex items-center px-2.5 py-1 rounded-md border border-[var(--border-primary)] bg-[var(--bg-card)] text-[11px] font-semibold text-[var(--text-secondary)]">
              {role === 'business' ? 'Brand Workspace' : String(role).toUpperCase() === 'ADMIN' ? 'Admin Workspace' : 'Creator Workspace'}
            </span>
          </div>

          {/* Right: actions + user menu */}
          <div className="flex items-center gap-2 shrink-0">
            {role === 'business' && onOpenCreateCampaign && (
              <button
                type="button"
                onClick={onOpenCreateCampaign}
                className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Post Campaign</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRoleSwitchClick}
              title={`Switch active role to ${targetRole}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="hidden md:inline">Switch</span>
            </button>

            <ThemeToggle />

            {userProfile && (
              <button
                type="button"
                onClick={() => (onOpenProfile ? onOpenProfile() : setCurrentTab('profile'))}
                title="Settings & Profile"
                className={`flex items-center gap-2 p-1 pr-2 rounded-lg border cursor-pointer shrink-0 ${
                  currentTab === 'profile'
                    ? 'border-[var(--accent)] bg-[var(--bg-card)]'
                    : 'border-transparent hover:border-[var(--border-primary)] hover:bg-[var(--bg-card)]'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-[var(--bg-card-subtle)] text-[var(--text-primary)] flex items-center justify-center font-bold text-xs border border-[var(--border-primary)] overflow-hidden shrink-0">
                  {userProfile.avatarUrl ? (
                    <img src={userProfile.avatarUrl} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    userProfile.name.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="hidden xl:flex items-center gap-1 leading-tight">
                  <span className="text-xs font-bold text-[var(--text-primary)] truncate max-w-[110px]">
                    {userProfile.name}
                  </span>
                  <VerificationBadge isVerified={userProfile.isVerified} size="sm" />
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={signOut}
              title="Log out"
              aria-label="Log out"
              className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-subtle)] cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <RoleSwitchModal
        isOpen={isRoleModalOpen}
        targetRole={switchTargetRole}
        onClose={() => setIsRoleModalOpen(false)}
        onSuccess={() => setCurrentTab('browse')}
      />
    </>
  );
};
