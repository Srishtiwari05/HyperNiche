import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { PortfolioSample, SocialLinks, UserProfile } from '../types';
import { VerificationBadge } from './VerificationBadge';
// shortcut: InstagramConnectCard paused until switched to direct Instagram-only OAuth.
// import { InstagramConnectCard } from './InstagramConnectCard';
import { CATEGORIES } from '../config/categories';
import { uploadMedia } from '../lib/storage';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building2,
  Camera,
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  IndianRupee,
  Instagram,
  Languages,
  Layers,
  MapPin,
  MessageSquare,
  Plus,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';

interface ProfilePageProps {
  viewingProfile?: UserProfile | null;
  onBack?: () => void;
  onNavigateToMessages?: () => void;
  onOpenCreateCampaign?: () => void;
}

const FOLLOWER_RANGES = ['Under 10K', '10K-50K', '50K-250K', 'Above 250K'];
const COMMON_LANGUAGES = ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Bengali', 'Gujarati', 'Punjabi'];

type EditSection = 'basic' | 'socials' | 'work' | 'privacy';

function normalizeUrl(url?: string) {
  if (!url) return '#';
  return url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  viewingProfile,
  onBack,
  onNavigateToMessages,
  onOpenCreateCampaign,
}) => {
  const {
    userProfile,
    updateUserProfile,
    linkedProviders,
    linkGoogleAccount,
    unlinkGoogleAccount,
    requestPasswordReset,
  } = useAuth();
  const { campaigns, applications, setActiveConversation } = useMarketplace();

  const isOwnProfile = !viewingProfile || viewingProfile.id === userProfile?.id;
  const profile: UserProfile | null = isOwnProfile ? userProfile : viewingProfile;

  const [isEditing, setIsEditing] = useState(false);
  const [editSection, setEditSection] = useState<EditSection>('basic');
  const [isPreviewPublic, setIsPreviewPublic] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingSample, setIsUploadingSample] = useState(false);

  // Account & Security state
  const [securityMsg, setSecurityMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [securityBusy, setSecurityBusy] = useState(false);

  // Editable Form fields
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [niche, setNiche] = useState('Fashion');
  const [categories, setCategories] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [followers, setFollowers] = useState('10K-50K');
  const [selfReportedReach, setSelfReportedReach] = useState('');
  const [selfReportedEngagement, setSelfReportedEngagement] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({});
  const [websiteOrInstagram, setWebsiteOrInstagram] = useState('');
  const [whatYouSell, setWhatYouSell] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [portfolioSamples, setPortfolioSamples] = useState<PortfolioSample[]>([]);
  const [minRate, setMinRate] = useState('');
  const [collaborationPreferences, setCollaborationPreferences] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [preferredNiches, setPreferredNiches] = useState<string[]>([]);
  const [letBrandsFindMe, setLetBrandsFindMe] = useState(profile?.letBrandsFindMe ?? true);

  // New sample draft
  const [sampleTitle, setSampleTitle] = useState('');
  const [sampleBrand, setSampleBrand] = useState('');
  const [sampleUrl, setSampleUrl] = useState('');
  const [sampleImageUrl, setSampleImageUrl] = useState('');

  React.useEffect(() => {
    if (profile) {
      setLetBrandsFindMe(profile.letBrandsFindMe ?? true);
    }
  }, [profile]);

  const startEditing = (section: EditSection = 'basic') => {
    if (!profile) return;
    setName(profile.name || '');
    setHandle(profile.handle || '');
    setBio(profile.bio || '');
    setCity(profile.city || '');
    setNiche(profile.niche || 'Fashion');
    setCategories(profile.categories || (profile.niche ? [profile.niche] : []));
    setLanguages(profile.languages || ['English', 'Hindi']);
    setFollowers(profile.followers || '10K-50K');
    setSelfReportedReach(profile.selfReportedReach || '');
    setSelfReportedEngagement(profile.selfReportedEngagement || '');
    setInstagramHandle(profile.instagramHandle || (profile.role === 'creator' ? profile.handle : '') || '');
    setSocialLinks(profile.socialLinks || {});
    setWebsiteOrInstagram(profile.websiteOrInstagram || '');
    setWhatYouSell(profile.whatYouSell || '');
    setPortfolio(profile.portfolio || '');
    setPortfolioSamples(profile.portfolioSamples || []);
    setMinRate(profile.minRate ? String(profile.minRate) : '');
    setCollaborationPreferences(profile.collaborationPreferences || '');
    setTargetAudience(profile.targetAudience || '');
    setPreferredNiches(profile.preferredNiches || []);
    setLetBrandsFindMe(profile.letBrandsFindMe ?? true);
    setEditSection(section);
    setSaveError('');
    setSaveSuccess(false);
    setIsPreviewPublic(false);
    setIsEditing(true);
  };

  const handleAvatarUpload = async (file?: File) => {
    if (!file || !isOwnProfile) return;
    setIsUploadingAvatar(true);
    setSaveError('');
    try {
      const url = await uploadMedia(file, 'avatars');
      await updateUserProfile({ avatarUrl: url });
      setSaveSuccess(true);
      window.setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err.message || 'Could not upload profile photo.');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSampleImageUpload = async (file?: File) => {
    if (!file) return;
    setIsUploadingSample(true);
    setSaveError('');
    try {
      const url = await uploadMedia(file, 'portfolios');
      setSampleImageUrl(url);
    } catch (err: any) {
      setSaveError(err.message || 'Could not upload sample image.');
    } finally {
      setIsUploadingSample(false);
    }
  };

  const addPortfolioSample = () => {
    if (!sampleTitle.trim()) return;
    const item: PortfolioSample = {
      id: `sample_${Date.now()}`,
      title: sampleTitle.trim(),
      brandName: sampleBrand.trim() || undefined,
      url: sampleUrl.trim() || undefined,
      imageUrl: sampleImageUrl || undefined,
    };
    setPortfolioSamples((prev) => [item, ...prev]);
    setSampleTitle('');
    setSampleBrand('');
    setSampleUrl('');
    setSampleImageUrl('');
  };

  const toggleItem = (list: string[], setter: (next: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleToggleBrandSearch = async (checked: boolean) => {
    setLetBrandsFindMe(checked);
    try {
      await updateUserProfile({ letBrandsFindMe: checked });
    } catch (err: any) {
      setSaveError(err.message || 'Could not update search visibility.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');

    if (!name.trim()) {
      setSaveError('Name cannot be empty.');
      return;
    }
    if (!handle.trim()) {
      setSaveError('Handle cannot be empty.');
      return;
    }
    const parsedRate = minRate.trim() ? Number(minRate) : undefined;
    if (minRate.trim() && (isNaN(Number(minRate)) || Number(minRate) < 0)) {
      setSaveError('Expected pricing must be a valid positive number.');
      return;
    }

    setIsSaving(true);
    try {
      await updateUserProfile({
        name: name.trim(),
        handle: handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`,
        bio: bio.trim(),
        city: city.trim(),
        niche,
        categories,
        languages,
        followers,
        selfReportedReach: selfReportedReach.trim() || undefined,
        selfReportedEngagement: selfReportedEngagement.trim() || undefined,
        instagramHandle: instagramHandle.trim() || undefined,
        socialLinks: {
          instagram: socialLinks.instagram?.trim() || undefined,
          youtube: socialLinks.youtube?.trim() || undefined,
          twitter: socialLinks.twitter?.trim() || undefined,
          linkedin: socialLinks.linkedin?.trim() || undefined,
          website: socialLinks.website?.trim() || undefined,
        },
        websiteOrInstagram: websiteOrInstagram.trim() || socialLinks.website?.trim() || instagramHandle.trim(),
        whatYouSell: whatYouSell.trim(),
        portfolio: portfolio.trim(),
        portfolioSamples,
        minRate: parsedRate,
        collaborationPreferences: collaborationPreferences.trim() || undefined,
        targetAudience: targetAudience.trim() || undefined,
        preferredNiches,
        letBrandsFindMe,
      });
      setIsEditing(false);
      setSaveSuccess(true);
      window.setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err: any) {
      setSaveError(err.message || 'Could not save profile changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Profile Completion Calculator (role-aware meaningful checks)
  const completion = useMemo(() => {
    if (!profile) return { percent: 0, missing: [] as Array<{ label: string; section: EditSection }> };
    const isBrand = profile.role === 'business';

    const checks: Array<{ ok: boolean; label: string; section: EditSection }> = isBrand
      ? [
          { ok: Boolean(profile.avatarUrl), label: 'Brand logo', section: 'basic' },
          { ok: Boolean(profile.name?.trim() && profile.bio?.trim() && profile.bio.trim().length > 15), label: 'Brand description', section: 'basic' },
          { ok: Boolean(profile.city?.trim()), label: 'Location', section: 'basic' },
          { ok: Boolean(profile.whatYouSell?.trim()), label: 'Industry / products', section: 'work' },
          { ok: Boolean(profile.websiteOrInstagram?.trim() || profile.socialLinks?.website), label: 'Website & social links', section: 'socials' },
          { ok: Boolean(profile.targetAudience?.trim() || (profile.preferredNiches && profile.preferredNiches.length > 0)), label: 'Target audience & niches', section: 'work' },
          { ok: Boolean(profile.collaborationPreferences?.trim()), label: 'Collaboration preferences', section: 'work' },
        ]
      : [
          { ok: Boolean(profile.avatarUrl), label: 'Profile photo', section: 'basic' },
          { ok: Boolean(profile.name?.trim() && profile.bio?.trim() && profile.bio.trim().length > 15), label: 'Bio & intro', section: 'basic' },
          { ok: Boolean(profile.niche?.trim() && profile.city?.trim()), label: 'Niche & location', section: 'basic' },
          { ok: Boolean(profile.languages && profile.languages.length > 0), label: 'Languages', section: 'basic' },
          { ok: Boolean(profile.instagramHandle?.trim() || profile.handle?.trim()), label: 'Instagram / social links', section: 'socials' },
          { ok: Boolean(profile.followers?.trim() && (profile.selfReportedReach || profile.selfReportedEngagement)), label: 'Reach & engagement stats', section: 'socials' },
          { ok: Boolean(profile.portfolio?.trim() || (profile.portfolioSamples && profile.portfolioSamples.length > 0)), label: 'Portfolio or samples', section: 'work' },
          { ok: Boolean(profile.minRate && profile.collaborationPreferences?.trim()), label: 'Pricing & collab preferences', section: 'work' },
        ];

    const done = checks.filter((c) => c.ok).length;
    return {
      percent: Math.round((done / checks.length) * 100),
      missing: checks.filter((c) => !c.ok).map(({ label, section }) => ({ label, section })),
    };
  }, [profile]);

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-sm font-bold text-[var(--text-primary)]">Profile not found</p>
        {onBack && (
          <button
            onClick={onBack}
            className="mt-4 px-5 py-2.5 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-bold cursor-pointer"
          >
            Go back
          </button>
        )}
      </div>
    );
  }

  const isBusiness = profile.role === 'business';
  const isVerified = Boolean(profile.isVerified);
  const showPrivateControls = isOwnProfile && !isPreviewPublic;

  const hasAcceptedDealWithUser = Boolean(
    !isOwnProfile &&
      userProfile &&
      applications.some((a) => {
        if (a.status !== 'accepted') return false;
        return userProfile.role === 'business'
          ? a.businessId === userProfile.id && a.creatorId === profile.id
          : a.creatorId === userProfile.id && a.businessId === profile.id;
      })
  );

  const handleOpenDirectChat = () => {
    if (!hasAcceptedDealWithUser || !userProfile) return;
    const acceptedApp = applications.find((a) => {
      if (a.status !== 'accepted') return false;
      return userProfile.role === 'business'
        ? a.businessId === userProfile.id && a.creatorId === profile.id
        : a.creatorId === userProfile.id && a.businessId === profile.id;
    });

    if (acceptedApp) {
      setActiveConversation({
        campaignId: acceptedApp.campaignId,
        campaignTitle: acceptedApp.campaignTitle,
        creatorId: acceptedApp.creatorId,
        businessId: acceptedApp.businessId,
        peerName: profile.name,
        peerHandle: profile.handle,
        applicationId: acceptedApp.id,
      });
      onNavigateToMessages?.();
    }
  };

  const userCampaigns = campaigns.filter((c) => c.businessId === profile.id && !c.removed && c.status !== 'removed');
  const userApplications = applications.filter((a) => a.creatorId === profile.id);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      {/* Back button when viewing another user */}
      {!isOwnProfile && onBack && (
        <button
          onClick={onBack}
          type="button"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to marketplace</span>
        </button>
      )}

      {/* Public Preview Banner */}
      {isOwnProfile && isPreviewPublic && (
        <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <Eye className="w-4 h-4 text-[var(--accent)]" />
            <span>
              Public Preview — Viewing your profile exactly as {isBusiness ? 'creators' : 'brands'} see it. Private details are hidden.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsPreviewPublic(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-bold cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span>Exit Preview</span>
          </button>
        </div>
      )}

      {/* Main Profile Card */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-primary)] rounded-3xl shadow-sm overflow-hidden">
        {/* Soft Editorial Cover Banner */}
        <div className="h-36 sm:h-48 w-full relative overflow-hidden bg-[var(--btn-primary-bg)]">
          <img
            src={isBusiness ? '/images/showcase/studio-shoot.jpg' : '/images/showcase/crosswalk-fashion.jpg'}
            alt=""
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-black/45 text-white backdrop-blur-md border border-white/20">
              {isBusiness ? 'Brand Profile' : 'Creator Profile'}
            </span>
          </div>
        </div>

        {/* Header Row */}
        <div className="px-5 sm:px-8 pb-8 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-6">
            <div className="flex items-end gap-4 sm:gap-5 min-w-0">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[var(--accent-soft)] border-4 border-[var(--bg-card)] shadow-md flex items-center justify-center font-black text-3xl text-[var(--accent)] shrink-0 font-['Archivo'] overflow-hidden">
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  profile.name.charAt(0).toUpperCase()
                )}
                {showPrivateControls && (
                  <label
                    title="Upload profile photo"
                    className="absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      disabled={isUploadingAvatar}
                      onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>

              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo'] truncate">
                    {profile.name}
                  </h1>
                  <VerificationBadge isVerified={isVerified} size="md" />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)] mt-1">
                  <span className="font-mono">{profile.handle}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                    {isBusiness ? <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" /> : <User className="w-3.5 h-3.5 text-[var(--accent)]" />}
                    {isBusiness ? 'Brand / Business' : 'Content Creator'}
                  </span>
                  {profile.city && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                        {profile.city}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons (all soft rounded pills) */}
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-end shrink-0">
              {isOwnProfile ? (
                !isEditing && (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsPreviewPublic((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-primary)] text-xs font-bold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
                    >
                      {isPreviewPublic ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isPreviewPublic ? 'Exit Preview' : `Preview as ${isBusiness ? 'Creator' : 'Brand'}`}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => startEditing('basic')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-bold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Profile</span>
                    </button>
                  </>
                )
              ) : (
                <>
                  {hasAcceptedDealWithUser ? (
                    <button
                      onClick={handleOpenDirectChat}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent)] text-white text-xs font-bold cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Message</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-[var(--text-muted)] bg-[var(--input-bg)] px-3.5 py-1.5 rounded-full border border-[var(--border-primary)] font-medium">
                      Message unlocks after deal acceptance
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Alerts */}
          {saveSuccess && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] border border-[var(--border-primary)] text-xs font-bold flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>Profile updated and saved across your account.</span>
            </div>
          )}

          {saveError && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {/* PROFILE COMPLETION BAR (Private to owner, hidden during edit or public preview) */}
          {showPrivateControls && !isEditing && (
            <div className="mb-7 p-4 sm:p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-[var(--text-primary)] font-['Archivo']">
                    Profile Completion — {completion.percent}%
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {completion.percent === 100
                      ? 'Your profile is complete and ready for top collaborations.'
                      : 'Complete the missing sections below to build trust and rank higher.'}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-[var(--accent-soft)] text-[var(--accent)]">
                  {completion.percent}%
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-[var(--bg-card-subtle)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--accent)]"
                  style={{ width: `${completion.percent}%` }}
                />
              </div>

              {completion.missing.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {completion.missing.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => startEditing(item.section)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-[var(--accent)]" />
                      <span>Add {item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* EDIT PROFILE INTERFACE (Sectioned) */}
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-6 pt-4 border-t border-[var(--border-primary)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { key: 'basic', label: '1. Basic Info' },
                      { key: 'socials', label: isBusiness ? '2. Website & Socials' : '2. Socials & Stats' },
                      { key: 'work', label: isBusiness ? '3. Brand & Preferences' : '3. Portfolio & Pricing' },
                      ...(!isBusiness ? [{ key: 'privacy', label: '4. Visibility' }] : []),
                    ] as Array<{ key: EditSection; label: string }>
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setEditSection(tab.key)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer ${
                        editSection === tab.key
                          ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                          : 'bg-[var(--bg-primary)] border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-full border border-[var(--border-primary)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-full bg-[var(--accent)] text-white text-xs font-bold disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>

              {/* SECTION 1: BASIC INFO */}
              {editSection === 'basic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                        {isBusiness ? 'Brand Name *' : 'Display Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                        Username / Handle *
                      </label>
                      <input
                        type="text"
                        required
                        value={handle}
                        onChange={(e) => setHandle(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                      {isBusiness ? 'Brand Description' : 'Creator Bio'}
                    </label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder={isBusiness ? 'Describe your products, mission, and brand voice...' : 'Tell brands about your content style, audience, and past hits...'}
                      className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                        Location (City, State, Country)
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Mumbai, Maharashtra, India"
                        className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    {!isBusiness ? (
                      <div>
                        <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                          Primary Niche
                        </label>
                        <select
                          value={niche}
                          onChange={(e) => setNiche(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                          Industry / What You Sell
                        </label>
                        <input
                          type="text"
                          value={whatYouSell}
                          onChange={(e) => setWhatYouSell(e.target.value)}
                          placeholder="e.g. Clean Skincare, Apparel"
                          className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-2 text-[var(--text-primary)]">
                      {isBusiness ? 'Brand Categories' : 'Content Categories'}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORIES.slice(0, 12).map((c) => {
                        const active = categories.includes(c.name);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => toggleItem(categories, setCategories, c.name)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                              active
                                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                                : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-primary)]'
                            }`}
                          >
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {!isBusiness && (
                    <div>
                      <label className="block text-xs font-bold mb-2 text-[var(--text-primary)]">
                        Languages Spoken
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {COMMON_LANGUAGES.map((lang) => {
                          const active = languages.includes(lang);
                          return (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => toggleItem(languages, setLanguages, lang)}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                                active
                                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                                  : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-primary)]'
                              }`}
                            >
                              {lang}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 2: SOCIALS & SELF-REPORTED STATS */}
              {editSection === 'socials' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                        Instagram Username
                      </label>
                      <input
                        type="text"
                        value={instagramHandle}
                        onChange={(e) => setInstagramHandle(e.target.value)}
                        placeholder="@yourhandle"
                        className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                        Website URL
                      </label>
                      <input
                        type="text"
                        value={socialLinks.website || websiteOrInstagram}
                        onChange={(e) => {
                          setSocialLinks({ ...socialLinks, website: e.target.value });
                          if (isBusiness) setWebsiteOrInstagram(e.target.value);
                        }}
                        placeholder="https://yourbrand.in"
                        className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                        YouTube Channel
                      </label>
                      <input
                        type="text"
                        value={socialLinks.youtube || ''}
                        onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                        placeholder="youtube.com/@channel"
                        className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                        {isBusiness ? 'LinkedIn' : 'X (Twitter)'}
                      </label>
                      <input
                        type="text"
                        value={(isBusiness ? socialLinks.linkedin : socialLinks.twitter) || ''}
                        onChange={(e) =>
                          setSocialLinks(
                            isBusiness
                              ? { ...socialLinks, linkedin: e.target.value }
                              : { ...socialLinks, twitter: e.target.value }
                          )
                        }
                        placeholder={isBusiness ? 'linkedin.com/company/brand' : 'x.com/handle'}
                        className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    </div>
                  </div>

                  {!isBusiness && (
                    <div className="p-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          Creator Statistics (Self-reported)
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--badge-yellow-bg)] text-[var(--badge-yellow-text)]">
                          Self-reported
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold mb-1 text-[var(--text-secondary)]">
                            Follower Count / Range
                          </label>
                          <input
                            type="text"
                            list="hn-edit-followers"
                            value={followers}
                            onChange={(e) => setFollowers(e.target.value)}
                            placeholder="e.g. 48K"
                            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                          />
                          <datalist id="hn-edit-followers">
                            {FOLLOWER_RANGES.map((f) => <option key={f} value={f} />)}
                          </datalist>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold mb-1 text-[var(--text-secondary)]">
                            Avg. Monthly Reach
                          </label>
                          <input
                            type="text"
                            value={selfReportedReach}
                            onChange={(e) => setSelfReportedReach(e.target.value)}
                            placeholder="e.g. 180K"
                            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold mb-1 text-[var(--text-secondary)]">
                            Engagement Rate (%)
                          </label>
                          <input
                            type="text"
                            value={selfReportedEngagement}
                            onChange={(e) => setSelfReportedEngagement(e.target.value)}
                            placeholder="e.g. 5.4%"
                            className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 3: WORK, PORTFOLIO, PRICING OR BRAND PREFERENCES */}
              {editSection === 'work' && (
                <div className="space-y-4">
                  {!isBusiness ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                            Expected Pricing (Starting ₹ INR)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={minRate}
                            onChange={(e) => setMinRate(e.target.value)}
                            placeholder="e.g. 15000"
                            className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                            Showreel / Portfolio Link
                          </label>
                          <input
                            type="text"
                            value={portfolio}
                            onChange={(e) => setPortfolio(e.target.value)}
                            placeholder="https://instagram.com/..."
                            className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                          Collaboration Preferences
                        </label>
                        <textarea
                          rows={2}
                          value={collaborationPreferences}
                          onChange={(e) => setCollaborationPreferences(e.target.value)}
                          placeholder="e.g. Paid Reels, Product Seeding + Retainers, 7-day turnaround..."
                          className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                        />
                      </div>

                      {/* Add Portfolio Sample / Previous Collab */}
                      <div className="p-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] space-y-3">
                        <div className="text-xs font-bold text-[var(--text-primary)]">
                          Portfolio Samples &amp; Previous Collaborations
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            value={sampleTitle}
                            onChange={(e) => setSampleTitle(e.target.value)}
                            placeholder="Sample title (e.g. Monsoon Reel)"
                            className="px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                          />
                          <input
                            type="text"
                            value={sampleBrand}
                            onChange={(e) => setSampleBrand(e.target.value)}
                            placeholder="Brand name (optional)"
                            className="px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                          />
                          <input
                            type="text"
                            value={sampleUrl}
                            onChange={(e) => setSampleUrl(e.target.value)}
                            placeholder="Link (optional)"
                            className="px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-dashed border-[var(--border-subtle)] bg-[var(--bg-card)] text-xs font-semibold cursor-pointer">
                            <Camera className="w-3.5 h-3.5 text-[var(--accent)]" />
                            <span>{isUploadingSample ? 'Uploading...' : sampleImageUrl ? 'Image attached' : 'Upload sample image'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              disabled={isUploadingSample}
                              onChange={(e) => handleSampleImageUpload(e.target.files?.[0])}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={addPortfolioSample}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-bold cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Sample</span>
                          </button>
                        </div>

                        {portfolioSamples.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                            {portfolioSamples.map((s) => (
                              <div
                                key={s.id}
                                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-primary)]"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[var(--text-primary)] truncate">{s.title}</div>
                                  {s.brandName && <div className="text-[10px] text-[var(--text-muted)]">Collab: {s.brandName}</div>}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setPortfolioSamples((prev) => prev.filter((item) => item.id !== s.id))}
                                  aria-label="Remove sample"
                                  className="p-1.5 rounded-full text-red-500 hover:bg-red-500/10 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                          Target Audience
                        </label>
                        <input
                          type="text"
                          value={targetAudience}
                          onChange={(e) => setTargetAudience(e.target.value)}
                          placeholder="e.g. Gen-Z & Millennials in Tier-1/2 Indian cities"
                          className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-2 text-[var(--text-primary)]">
                          Preferred Creator Niches
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {CATEGORIES.slice(0, 12).map((c) => {
                            const active = preferredNiches.includes(c.name);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => toggleItem(preferredNiches, setPreferredNiches, c.name)}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                                  active
                                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                                    : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-primary)]'
                                }`}
                              >
                                {c.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                          Collaboration Preferences &amp; Campaign Requirements
                        </label>
                        <textarea
                          rows={2}
                          value={collaborationPreferences}
                          onChange={(e) => setCollaborationPreferences(e.target.value)}
                          placeholder="e.g. Product seeding + paid Reels, usage rights for Meta ads..."
                          className="w-full px-4 py-2.5 rounded-2xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* SECTION 4: VISIBILITY (Creator) */}
              {editSection === 'privacy' && !isBusiness && (
                <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={letBrandsFindMe}
                      onChange={(e) => setLetBrandsFindMe(e.target.checked)}
                      className="w-4 h-4 rounded accent-[var(--accent)] cursor-pointer"
                    />
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      Let brands find me in Creator Discovery
                    </span>
                  </label>
                  <p className="text-xs text-[var(--text-secondary)] pl-6">
                    When disabled, your profile is hidden from brand discovery searches, but brands reviewing your campaign applications can still view your profile.
                  </p>
                </div>
              )}
            </form>
          ) : (
            /* DISPLAY VIEW (Separate Creator & Brand Sections) */
            <div className="space-y-8 pt-5 border-t border-[var(--border-primary)]">
              {/* ABOUT */}
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo'] mb-2">
                  {isBusiness ? 'About Brand' : 'About Creator'}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {profile.bio ||
                    (isBusiness
                      ? 'Indian consumer brand partnering directly with creators on transparent collaborations.'
                      : 'Content creator crafting engaging stories and authentic brand integrations.')}
                </p>

                {((profile.categories && profile.categories.length > 0) || (profile.languages && profile.languages.length > 0)) && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {profile.categories?.map((cat) => (
                      <span
                        key={cat}
                        className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--pill-bg)] text-[var(--pill-text)] border border-[var(--border-primary)]"
                      >
                        {cat}
                      </span>
                    ))}
                    {!isBusiness &&
                      profile.languages?.map((lang) => (
                        <span
                          key={lang}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--bg-primary)] text-[var(--text-secondary)] border border-[var(--border-primary)]"
                        >
                          <Languages className="w-3 h-3 text-[var(--accent)]" />
                          {lang}
                        </span>
                      ))}
                  </div>
                )}
              </section>

              {/* ROLE-SPECIFIC METRICS & OVERVIEW */}
              {!isBusiness ? (
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo']">
                      Creator Stats &amp; Collaboration Rates
                    </h2>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--badge-yellow-bg)] text-[var(--badge-yellow-text)]">
                        Self-reported stats
                      </span>
                      {isVerified && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--badge-green-bg)] text-[var(--badge-green-text)]">
                          Verified account
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-4 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Followers</span>
                      <span className="text-base font-black text-[var(--text-primary)] mt-0.5 block">
                        {profile.followers || '10K-50K'}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Avg. Reach</span>
                      <span className="text-base font-black text-[var(--text-primary)] mt-0.5 block">
                        {profile.selfReportedReach || 'Not added'}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Engagement</span>
                      <span className="text-base font-black text-[var(--text-primary)] mt-0.5 block">
                        {profile.selfReportedEngagement || 'Not added'}
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Expected Starting Rate</span>
                      <span className="text-base font-black text-[var(--accent)] mt-0.5 inline-flex items-center gap-0.5">
                        <IndianRupee className="w-4 h-4" />
                        {profile.minRate ? profile.minRate.toLocaleString('en-IN') : 'Open to pitch'}
                      </span>
                    </div>
                  </div>

                  {profile.collaborationPreferences && (
                    <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)]">
                      <div className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                        Collaboration Preferences
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--text-primary)]">{profile.collaborationPreferences}</p>
                    </div>
                  )}
                </section>
              ) : (
                <section className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo']">
                    Brand Overview &amp; Creator Requirements
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Industry / Products</span>
                      <span className="text-sm font-bold text-[var(--text-primary)] mt-0.5 block">
                        {profile.whatYouSell || 'Consumer Goods'}
                      </span>
                    </div>
                    <div className="p-4 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Website / Store</span>
                      <span className="text-sm font-bold text-[var(--text-primary)] mt-0.5 block truncate">
                        {profile.websiteOrInstagram || profile.socialLinks?.website || profile.handle}
                      </span>
                    </div>
                    <div className="p-4 rounded-2xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] block">Target Audience</span>
                      <span className="text-sm font-bold text-[var(--text-primary)] mt-0.5 block">
                        {profile.targetAudience || 'Pan-India consumers'}
                      </span>
                    </div>
                  </div>

                  {profile.preferredNiches && profile.preferredNiches.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">Preferred Creator Niches:</span>
                      {profile.preferredNiches.map((n) => (
                        <span key={n} className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
                          {n}
                        </span>
                      ))}
                    </div>
                  )}

                  {profile.collaborationPreferences && (
                    <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)]">
                      <div className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                        Collaboration Preferences
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--text-primary)]">{profile.collaborationPreferences}</p>
                    </div>
                  )}
                </section>
              )}

              {/* SOCIAL MEDIA LINKS */}
              <section>
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo'] mb-3">
                  Social Presence &amp; Links
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(profile.instagramHandle || (!isBusiness && profile.handle)) && (
                    <a
                      href={`https://instagram.com/${(profile.instagramHandle || profile.handle).replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-primary)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <Instagram className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>{profile.instagramHandle || profile.handle}</span>
                    </a>
                  )}
                  {profile.socialLinks?.website && (
                    <a
                      href={normalizeUrl(profile.socialLinks.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-primary)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>Website</span>
                    </a>
                  )}
                  {profile.socialLinks?.youtube && (
                    <a
                      href={normalizeUrl(profile.socialLinks.youtube)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-primary)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>YouTube</span>
                    </a>
                  )}
                  {(profile.socialLinks?.twitter || profile.socialLinks?.linkedin) && (
                    <a
                      href={normalizeUrl(profile.socialLinks?.twitter || profile.socialLinks?.linkedin)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-primary)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>{isBusiness ? 'LinkedIn' : 'X (Twitter)'}</span>
                    </a>
                  )}
                </div>
              </section>

              {/* OFFICIAL INSTAGRAM CONNECTION (Paused until direct Instagram-only OAuth is configured)
              {!isBusiness && showPrivateControls && (
                <section className="pt-4 border-t border-[var(--border-primary)] space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo']">
                      Official Instagram Analytics (Optional)
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--badge-green-bg)] text-[var(--badge-green-text)]">
                      OAuth Verified
                    </span>
                  </div>
                  <InstagramConnectCard creatorId={profile.id} />
                </section>
              )}
              */}

              {/* CREATOR PORTFOLIO & SAMPLES */}
              {!isBusiness && (
                <section className="pt-4 border-t border-[var(--border-primary)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo']">
                      Portfolio &amp; Content Samples
                    </h2>
                    {showPrivateControls && (
                      <button
                        type="button"
                        onClick={() => startEditing('work')}
                        className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        + Add Sample
                      </button>
                    )}
                  </div>

                  {profile.portfolio && (
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Globe className="w-4 h-4 text-[var(--accent)] shrink-0" />
                        <span className="text-xs font-bold text-[var(--text-primary)] truncate">{profile.portfolio}</span>
                      </div>
                      <a
                        href={normalizeUrl(profile.portfolio)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--accent)] text-white text-xs font-bold shrink-0"
                      >
                        <span>Open Portfolio</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {profile.portfolioSamples && profile.portfolioSamples.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {profile.portfolioSamples.map((sample) => (
                        <div
                          key={sample.id}
                          className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] overflow-hidden card-motion flex flex-col justify-between"
                        >
                          {sample.imageUrl && (
                            <img src={sample.imageUrl} alt={sample.title} className="w-full h-36 object-cover" />
                          )}
                          <div className="p-3.5 space-y-1">
                            <div className="text-xs font-bold text-[var(--text-primary)]">{sample.title}</div>
                            {sample.brandName && (
                              <div className="text-[11px] text-[var(--text-secondary)]">Brand: {sample.brandName}</div>
                            )}
                            {sample.url && (
                              <a
                                href={normalizeUrl(sample.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent)] pt-1"
                              >
                                <span>View sample</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : !profile.portfolio ? (
                    <div className="p-6 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] text-center text-xs text-[var(--text-muted)]">
                      No portfolio links or content samples added yet.
                    </div>
                  ) : null}
                </section>
              )}

              {/* ACTIVITY (Brand Campaigns / Creator Collaborations) */}
              <section className="pt-4 border-t border-[var(--border-primary)]">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo']">
                    {isBusiness ? 'Active & Previous Campaigns' : 'Collaborations & Applications'}
                  </h2>
                  {isBusiness && showPrivateControls && onOpenCreateCampaign && (
                    <button
                      onClick={onOpenCreateCampaign}
                      className="text-xs font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Post Campaign</span>
                    </button>
                  )}
                </div>

                {isBusiness ? (
                  userCampaigns.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] text-center">
                      <Briefcase className="w-7 h-7 text-[var(--text-muted)] mx-auto mb-2 opacity-60" />
                      <p className="text-xs font-bold text-[var(--text-primary)]">No campaigns posted yet</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {userCampaigns.map((camp) => (
                        <div
                          key={camp.id}
                          className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] card-motion flex flex-col justify-between"
                        >
                          <div>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--pill-bg)] text-[var(--pill-text)] border border-[var(--border-primary)]">
                              {camp.category}
                            </span>
                            <h3 className="text-sm font-bold text-[var(--text-primary)] mt-2">{camp.title}</h3>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-[var(--border-primary)] flex items-center justify-between text-xs">
                            <span className="font-bold text-[var(--accent)]">₹{camp.budget.toLocaleString('en-IN')}</span>
                            <span className="text-[var(--text-secondary)]">{camp.applicantsCount || 0} applicants</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ) : userApplications.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] text-center text-xs text-[var(--text-muted)]">
                    No active collaborations yet.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {userApplications.slice(0, 5).map((app) => (
                      <div
                        key={app.id}
                        className="p-3.5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--text-primary)] truncate">{app.campaignTitle}</div>
                          <div className="text-[11px] text-[var(--text-secondary)] truncate">Status: {app.status}</div>
                        </div>
                        <span className="text-xs font-bold text-[var(--accent)] shrink-0">
                          ₹{app.proposedRate.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* PRIVATE VISIBILITY & ACCOUNT SECURITY (Never shown in public preview or to other users) */}
              {showPrivateControls && (
                <section className="pt-6 border-t border-[var(--border-primary)] space-y-4">
                  {!isBusiness && (
                    <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)]">
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={letBrandsFindMe}
                          onChange={(e) => handleToggleBrandSearch(e.target.checked)}
                          className="w-4 h-4 rounded accent-[var(--accent)] cursor-pointer"
                        />
                        <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                          Let brands find me in Creator Discovery
                        </span>
                      </label>
                    </div>
                  )}

                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-['Archivo'] mb-2">
                      Account &amp; Security
                    </h2>

                    {securityMsg && (
                      <div
                        className={`mb-3 p-3 rounded-2xl text-xs font-semibold border ${
                          securityMsg.type === 'success'
                            ? 'bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] border-[var(--border-primary)]'
                            : 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                        }`}
                      >
                        {securityMsg.text}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--text-primary)]">Google Sign-In</div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {linkedProviders.includes('google') ? 'Linked to this account' : 'Not linked yet'}
                          </div>
                        </div>
                        {linkedProviders.includes('google') ? (
                          <button
                            type="button"
                            disabled={securityBusy || linkedProviders.length < 2}
                            onClick={async () => {
                              setSecurityBusy(true);
                              setSecurityMsg(null);
                              try {
                                await unlinkGoogleAccount();
                                setSecurityMsg({ type: 'success', text: 'Google account unlinked.' });
                              } catch (err: any) {
                                setSecurityMsg({ type: 'error', text: err.message || 'Could not unlink Google.' });
                              } finally {
                                setSecurityBusy(false);
                              }
                            }}
                            className="px-3.5 py-1.5 rounded-full border border-[var(--border-primary)] text-[11px] font-bold text-[var(--text-secondary)] cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            Unlink
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={securityBusy}
                            onClick={async () => {
                              setSecurityBusy(true);
                              setSecurityMsg(null);
                              try {
                                await linkGoogleAccount();
                              } catch (err: any) {
                                setSecurityMsg({ type: 'error', text: err.message || 'Could not link Google.' });
                                setSecurityBusy(false);
                              }
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] font-bold cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            Link Google
                          </button>
                        )}
                      </div>

                      <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-primary)] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[var(--text-primary)]">Password</div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {profile.email}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={securityBusy || !profile.email}
                          onClick={async () => {
                            setSecurityBusy(true);
                            setSecurityMsg(null);
                            try {
                              await requestPasswordReset(profile.email);
                              setSecurityMsg({ type: 'success', text: `Reset link sent to ${profile.email}.` });
                            } catch (err: any) {
                              setSecurityMsg({ type: 'error', text: err.message || 'Could not send reset email.' });
                            } finally {
                              setSecurityBusy(false);
                            }
                          }}
                          className="px-3.5 py-1.5 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] text-[11px] font-bold text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          Reset Password
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
