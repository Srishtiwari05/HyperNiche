'use client';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { SidebarNav, AppNavTab } from './components/SidebarNav';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Hero } from './components/Hero';
import { CategoryGrid } from './components/CategoryGrid';
import { MainMarketplace } from './components/MainMarketplace';
import { DiscoverCreatorsView } from './components/DiscoverCreatorsView';
import { AnalyticsOverview } from './components/AnalyticsOverview';
import { HowItWorks } from './components/HowItWorks';
import { Footer } from './components/Footer';
import { SignupFlow } from './components/SignupFlow';
import { PublicLanding } from './components/PublicLanding';
import { CreateCampaignModal } from './components/CreateCampaignModal';
import { ApplyCampaignModal } from './components/ApplyCampaignModal';
import { SendBriefModal } from './components/SendBriefModal';
import { ProfilePage } from './components/ProfilePage';
import { MessagesInbox } from './components/MessagesInbox';
import { MyCampaignsView } from './components/MyCampaignsView';
import { AffiliateMarketingView } from './components/AffiliateMarketingView';
import { ManagedGrowthView } from './components/ManagedGrowthView';
import { ManageApplicationsView } from './components/ManageApplicationsView';
import { MyApplicationsView } from './components/MyApplicationsView';
import { UserProfile, Campaign, UserRole } from './types';

const MainAppContent: React.FC = () => {
  const {
    userProfile,
    currentUser,
    isLoading,
    authError,
    isPasswordRecovery,
    updatePassword,
    dismissPasswordRecovery,
    retryAuth,
  } = useAuth();
  const { messages } = useMarketplace();
  const [publicScreen, setPublicScreen] = useState<'home' | 'signup' | 'login'>('home');
  const [preferredRole, setPreferredRole] = useState<UserRole | undefined>(undefined);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [recoveryPassword, setRecoveryPassword] = useState('');
  const [recoveryConfirm, setRecoveryConfirm] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [recoverySaving, setRecoverySaving] = useState(false);

  useEffect(() => {
    if (!currentUser) setPublicScreen('home');
  }, [currentUser?.id]);

  const [currentTab, setCurrentTab] = useState<AppNavTab>('browse');
  const [viewingUserProfile, setViewingUserProfile] = useState<UserProfile | null>(null);

  const [isCreateCampaignOpen, setIsCreateCampaignOpen] = useState(false);
  const [applyingCampaign, setApplyingCampaign] = useState<Campaign | null>(null);
  const [briefTargetCreator, setBriefTargetCreator] = useState<UserProfile | null>(null);

  if (authError) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex items-center justify-center p-4">
        <div className="max-w-md w-full p-6 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)] shadow-sm text-center">
          <div className="w-10 h-10 rounded-lg bg-[var(--badge-pink-bg)] text-[var(--badge-pink-text)] flex items-center justify-center mx-auto mb-3 font-bold">
            !
          </div>
          <h2 className="text-lg font-bold font-['Archivo'] mb-1">Can&apos;t connect to the server</h2>
          <p className="text-xs text-[var(--text-secondary)] mb-4 leading-relaxed break-words font-mono">
            {authError}
          </p>
          <button
            type="button"
            onClick={retryAuth}
            className="w-full py-2.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex items-center justify-center">
        <span className="text-xs font-bold tracking-wider text-[var(--text-secondary)] font-['Archivo']">
          Loading Hyperniche...
        </span>
      </div>
    );
  }

  if (isPasswordRecovery) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 shadow-lg space-y-4">
          <div>
            <h2 className="text-xl font-black tracking-tight font-['Archivo']">Set a new password</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Choose a strong password (minimum 8 characters) for your Hyperniche account.
            </p>
          </div>

          {recoveryError && (
            <div className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold border border-red-500/20">
              {recoveryError}
            </div>
          )}

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setRecoveryError('');
              if (recoveryPassword !== recoveryConfirm) {
                setRecoveryError('Passwords do not match.');
                return;
              }
              setRecoverySaving(true);
              try {
                await updatePassword(recoveryPassword);
                setRecoveryPassword('');
                setRecoveryConfirm('');
                if (typeof window !== 'undefined' && window.location.hash.includes('type=recovery')) {
                  window.history.replaceState(null, '', window.location.pathname);
                }
              } catch (err: any) {
                setRecoveryError(err.message || 'Could not update password.');
              } finally {
                setRecoverySaving(false);
              }
            }}
            className="space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold mb-1">New password</label>
              <input
                type="password"
                required
                minLength={8}
                value={recoveryPassword}
                onChange={(e) => setRecoveryPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Confirm new password</label>
              <input
                type="password"
                required
                minLength={8}
                value={recoveryConfirm}
                onChange={(e) => setRecoveryConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={dismissPasswordRecovery}
                className="px-4 py-2 rounded-xl border border-[var(--border-primary)] text-xs font-bold text-[var(--text-secondary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={recoverySaving}
                className="px-5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {recoverySaving ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    if (currentUser) return <SignupFlow onBackToHome={() => setPublicScreen('home')} />;
    if (publicScreen === 'home') {
      return (
        <PublicLanding
          onCreateAccount={(role) => {
            setPreferredRole(role);
            setPublicScreen('signup');
          }}
          onLogin={() => setPublicScreen('login')}
        />
      );
    }
    return (
      <SignupFlow
        initialMode={publicScreen}
        initialRole={preferredRole}
        onBackToHome={() => setPublicScreen('home')}
      />
    );
  }

  const role = userProfile.role;
  const isBusiness = role === 'business';
  const unreadMessagesCount = messages.filter(
    (m) => m.receiverId === userProfile.id && !m.read
  ).length;

  const navigateTab = (tab: AppNavTab) => {
    if (tab !== 'profile') {
      setViewingUserProfile(null);
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0 });
  };

  const scrollToCategories = () => {
    setCurrentTab('browse');
    window.setTimeout(() => {
      document.getElementById('categories-section')?.scrollIntoView({ block: 'start' });
    }, 0);
  };

  const handleOpenOwnProfile = () => {
    setViewingUserProfile(null);
    setCurrentTab('profile');
    window.scrollTo({ top: 0 });
  };

  const handleViewUserProfile = (target: UserProfile) => {
    setViewingUserProfile(target);
    setCurrentTab('profile');
    window.scrollTo({ top: 0 });
  };

  const handleViewBusinessProfile = (camp: Campaign) => {
    setViewingUserProfile({
      id: camp.businessId,
      role: 'business',
      name: camp.businessName,
      handle: camp.businessHandle,
      email: `${camp.businessHandle.replace('@', '')}@example.com`,
      whatYouSell: camp.title,
      websiteOrInstagram: camp.businessHandle,
      isVerified: camp.businessIsVerified,
      bio: camp.description,
    });
    setCurrentTab('profile');
    window.scrollTo({ top: 0 });
  };

  return (
    <div className={`min-h-screen relative ${currentTab === 'messages' ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : ''} bg-[var(--bg-primary)] text-[var(--text-primary)] flex`}>
      <AmbientBackdrop />

      {/* Persistent Sidebar Navigation matching reference screens */}
      <SidebarNav
        currentTab={currentTab}
        onSelectTab={navigateTab}
        unreadMessagesCount={unreadMessagesCount}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        isBusiness={isBusiness}
      />

      {/* Right Main Column offset by fixed desktop sidebar width */}
      <div className={`relative z-10 flex-1 min-w-0 flex flex-col lg:pl-[228px] ${currentTab === 'messages' ? 'h-full min-h-0 overflow-hidden' : ''}`}>
        <Header
          currentTab={currentTab}
          setCurrentTab={navigateTab}
          onOpenCreateCampaign={() => setIsCreateCampaignOpen(true)}
          onOpenProfile={handleOpenOwnProfile}
          onOpenMessages={() => navigateTab('messages')}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
        />

        <div className={`flex-1 flex flex-col ${currentTab === 'messages' ? 'min-h-0 overflow-hidden' : ''}`}>
          {currentTab === 'browse' && (
            <main>
              <Hero
                onPostCampaign={() => setIsCreateCampaignOpen(true)}
                onBrowseCreators={() => navigateTab('creators')}
                onSeeOpenDeals={() => navigateTab('creators')}
                onBrowseCategories={scrollToCategories}
                onViewProfile={handleViewUserProfile}
              />

              <CategoryGrid id="categories-section" />

              <MainMarketplace
                onOpenSendBrief={(creator) => setBriefTargetCreator(creator)}
                onOpenApplyCampaign={(campaign) => setApplyingCampaign(campaign)}
                onViewProfile={handleViewUserProfile}
                onViewBusinessProfile={handleViewBusinessProfile}
              />

              <HowItWorks />
            </main>
          )}

          {currentTab === 'creators' && (
            <main>
              {isBusiness ? (
                <DiscoverCreatorsView
                  onViewProfile={handleViewUserProfile}
                  onSendBrief={(creator) => setBriefTargetCreator(creator)}
                />
              ) : (
                <MainMarketplace
                  onOpenSendBrief={(creator) => setBriefTargetCreator(creator)}
                  onOpenApplyCampaign={(campaign) => setApplyingCampaign(campaign)}
                  onViewProfile={handleViewUserProfile}
                  onViewBusinessProfile={handleViewBusinessProfile}
                />
              )}
            </main>
          )}

          {currentTab === 'analytics' && (
            <main>
              <AnalyticsOverview
                onOpenCampaigns={() => navigateTab(isBusiness ? 'my-campaigns' : 'applications')}
              />
            </main>
          )}

          {currentTab === 'my-campaigns' && isBusiness && (
            <main>
              <MyCampaignsView
                onOpenCreateCampaign={() => setIsCreateCampaignOpen(true)}
                onViewApplicants={() => navigateTab('applications')}
              />
            </main>
          )}

          {currentTab === 'affiliates' && isBusiness && (
            <main>
              <AffiliateMarketingView
                onBrowseCreators={() => navigateTab('creators')}
              />
            </main>
          )}

          {currentTab === 'managed-growth' && (
            <main>
              <ManagedGrowthView />
            </main>
          )}

          {currentTab === 'applications' && (
            <main>
              {isBusiness ? (
                <ManageApplicationsView
                  onOpenMessages={() => navigateTab('messages')}
                />
              ) : (
                <MyApplicationsView
                  onBrowseDeals={() => navigateTab('creators')}
                  onOpenMessages={() => navigateTab('messages')}
                />
              )}
            </main>
          )}

          {currentTab === 'messages' && (
            <main className="flex-1 min-h-0 overflow-hidden flex flex-col">
              <MessagesInbox />
            </main>
          )}

          {currentTab === 'profile' && (
            <main className="flex-1 flex flex-col">
              <ProfilePage
                viewingProfile={viewingUserProfile}
                onBack={() => {
                  setViewingUserProfile(null);
                  navigateTab('browse');
                }}
                onNavigateToMessages={() => navigateTab('messages')}
                onOpenCreateCampaign={() => setIsCreateCampaignOpen(true)}
              />
            </main>
          )}
        </div>

        {currentTab !== 'messages' && <Footer />}
      </div>

      {/* Centered Viewport Modals */}
      <CreateCampaignModal
        isOpen={isCreateCampaignOpen}
        onClose={() => setIsCreateCampaignOpen(false)}
      />

      <ApplyCampaignModal
        campaign={applyingCampaign}
        isOpen={applyingCampaign !== null}
        onClose={() => setApplyingCampaign(null)}
      />

      <SendBriefModal
        creator={briefTargetCreator}
        isOpen={briefTargetCreator !== null}
        onClose={() => setBriefTargetCreator(null)}
        onOpenMessages={() => navigateTab('messages')}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MarketplaceProvider>
          <MainAppContent />
        </MarketplaceProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
