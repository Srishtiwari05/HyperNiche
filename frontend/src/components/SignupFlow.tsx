import React, { useState } from 'react';
import { useAuth, validatePassword } from '../context/AuthContext';
import { UserRole } from '../types';
import { CATEGORIES } from '../config/categories';
import { ArrowLeft, ArrowRight, Building2, User, Sparkles, AlertCircle, Camera } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import { uploadMedia } from '../lib/storage';
import { LocationPicker } from './LocationPicker';
import { ShowcaseRotator } from './ShowcaseRotator';
import { AmbientBackdrop } from './AmbientBackdrop';

const MOODBOARD_PINS = [
  { img: '/images/showcase/studio-shoot.jpg', label: 'Studio Production', aspect: 'aspect-[3/4]' },
  { img: '/images/showcase/stay-loud.jpg', label: 'Bold Campaigns', aspect: 'aspect-[4/3]' },
  { img: '/images/showcase/crosswalk-fashion.jpg', label: 'Fashion & D2C', aspect: 'aspect-square' },
  { img: '/images/showcase/mobile-stream.jpg', label: 'Short-Form Video', aspect: 'aspect-[4/3]' },
  { img: '/images/showcase/desk-floating.jpg', label: 'Creator Ops', aspect: 'aspect-[4/3]' },
  { img: '/images/showcase/camera-lens.jpg', label: 'Behind the Lens', aspect: 'aspect-[3/4]' },
];

const BUSINESS_SELL_OPTIONS = [
  'Clothing & Streetwear',
  'Beauty & Skincare',
  'Consumer Tech & Accessories',
  'Food & Beverages',
  'Fitness & Supplements',
  'Home & Interior Decor',
  'Mobile Apps & Fintech',
  'Automotive & Riding Gear',
  'Pet Care Products',
  'Other Consumer Goods',
];

const FOLLOWER_RANGES = [
  'Under 10K',
  '10K-50K',
  '50K-250K',
  'Above 250K',
];

interface SignupFlowProps {
  initialMode?: 'signup' | 'login';
  initialRole?: UserRole;
  onBackToHome?: () => void;
}

export const SignupFlow: React.FC<SignupFlowProps> = ({ initialMode = 'signup', initialRole, onBackToHome }) => {
  const { theme } = useTheme();
  const isLightMode = theme === 'light';

  const { 
    currentUser, 
    signUp, 
    signIn, 
    signInWithGoogle,
    requestPasswordReset,
    needsProfileCompletion, 
    completeProfileForCurrentUser,
    updateUserProfile,
  } = useAuth();

  // Slide state: 1 to 4 (starts on Step 2 if role is already chosen via CTA, or Step 4 if login)
  const [step, setStep] = useState<number>(initialMode === 'login' ? 4 : (initialRole ? 2 : 1));
  const [role, setRole] = useState<UserRole>(initialRole || 'business');
  const [accountType, setAccountType] = useState<'new' | 'existing'>(initialMode === 'login' ? 'existing' : 'new');

  // Step 3 Creator fields (fully manual & customizable)
  const [creatorDisplayName, setCreatorDisplayName] = useState('');
  const [creatorHandle, setCreatorHandle] = useState('');
  const [creatorFollowers, setCreatorFollowers] = useState('10K-50K');
  const [creatorNiche, setCreatorNiche] = useState('Fashion');
  const [creatorBio, setCreatorBio] = useState('');
  const [creatorCity, setCreatorCity] = useState('Mumbai');
  const [creatorState, setCreatorState] = useState('Maharashtra');
  const [creatorCountry, setCreatorCountry] = useState('India');

  // Step 3 Business fields (fully manual & customizable)
  const [businessName, setBusinessName] = useState('');
  const [businessWebOrInsta, setBusinessWebOrInsta] = useState('');
  const [businessWhatYouSell, setBusinessWhatYouSell] = useState('Clothing & Streetwear');
  const [businessBio, setBusinessBio] = useState('');
  const [businessCity, setBusinessCity] = useState('Bengaluru');
  const [businessState, setBusinessState] = useState('Karnataka');
  const [businessCountry, setBusinessCountry] = useState('India');

  const formatLocation = (c: string, s: string, co: string) =>
    [c, s, co].map((v) => v.trim()).filter(Boolean).join(', ') || 'India';

  // Step 4 Auth fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [resetSentMsg, setResetSentMsg] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  const handleAvatarPick = (file?: File) => {
    if (!file) return;
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const persistAvatarAfterAuth = async () => {
    if (!avatarFile) return;
    try {
      const url = await uploadMedia(avatarFile, 'avatars');
      await updateUserProfile({ avatarUrl: url });
    } catch (err) {
      console.warn('Avatar upload note:', err);
    }
  };

  // Step indicator calculation:
  // Step 1: Step 1 of 4
  // Step 2: Step 2 of 4
  // Step 3: Step 3 of 4 (or Step 2 of 4 if logged-in completing profile)
  // Step 4: Step 4 of 4 (or Step 3 of 3 if existing user logging in)
  const isCompletionMode = Boolean(needsProfileCompletion && currentUser);
  
  const getStepLabel = () => {
    if (step === 1) return 'Getting started';
    if (step === 2) return 'Account type';
    if (step === 3) return 'Tell us about yourself';
    return accountType === 'new' ? 'Create account' : 'Log in';
  };

  const getStepNumber = () => {
    if (isCompletionMode) {
      return step === 1 ? 'Step 1 of 2' : 'Step 2 of 2';
    }
    if (accountType === 'existing' && step === 4) {
      return 'Step 3 of 3';
    }
    return `Step ${step} of 4`;
  };

  const progressPercent = isCompletionMode
    ? (step === 1 ? 50 : 100)
    : Math.round((step / 4) * 100);

  const handleStep1SelectRole = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setErrorMsg('');
    setSaveFailed(false);
    if (isCompletionMode) {
      // Logged in without a saved profile: after choosing role, show the same 3-question slide used for new users!
      setStep(3);
    } else {
      setStep(2);
    }
  };

  const handleStep2SelectAccount = (selectedType: 'new' | 'existing') => {
    setAccountType(selectedType);
    setErrorMsg('');
    setSaveFailed(false);
    if (selectedType === 'new') {
      setStep(3);
    } else {
      // skip step 3 and go straight to Step 4 (Log in)
      setStep(4);
    }
  };

  const handleStep3SubmitQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaveFailed(false);

    if (role === 'creator') {
      if (!creatorHandle.trim()) {
        setErrorMsg('Please enter your Instagram handle.');
        return;
      }
    } else {
      if (!businessName.trim()) {
        setErrorMsg('Please enter your business name.');
        return;
      }
      if (!businessWebOrInsta.trim()) {
        setErrorMsg('Please enter your website or Instagram.');
        return;
      }
    }

    // If logged-in user without a saved profile: save the profile and open the main page!
    if (isCompletionMode) {
      setIsSubmitting(true);
      try {
        const payload = role === 'creator' ? {
          handle: creatorHandle.startsWith('@') ? creatorHandle : `@${creatorHandle}`,
          followers: creatorFollowers,
          niche: creatorNiche,
          city: formatLocation(creatorCity, creatorState, creatorCountry),
          bio: creatorBio.trim() || undefined,
          name: creatorDisplayName.trim() || creatorHandle.replace('@', ''),
        } : {
          name: businessName,
          handle: businessWebOrInsta.startsWith('@') ? businessWebOrInsta : `@${businessName.toLowerCase().replace(/\s+/g, '')}`,
          websiteOrInstagram: businessWebOrInsta,
          whatYouSell: businessWhatYouSell,
          bio: businessBio.trim() || undefined,
          city: formatLocation(businessCity, businessState, businessCountry),
        };

        let avatarUrl = '';
        if (avatarFile) {
          avatarUrl = await uploadMedia(avatarFile, 'avatars');
        }
        await completeProfileForCurrentUser(role, { ...payload, avatarUrl });
      } catch (err: any) {
        console.error('Save profile error:', err);
        setErrorMsg(err.message || "Couldn't save your profile, please try again");
        setSaveFailed(true);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setStep(4);
  };

  const handleStep4AuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaveFailed(false);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }

    if (accountType === 'new') {
      const pwdErr = validatePassword(password);
      if (pwdErr) {
        setErrorMsg(pwdErr);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (accountType === 'new') {
        const extra = role === 'creator' ? {
          name: creatorDisplayName.trim() || creatorHandle.replace('@', ''),
          handle: creatorHandle.startsWith('@') ? creatorHandle : `@${creatorHandle}`,
          followers: creatorFollowers,
          niche: creatorNiche,
          bio: creatorBio.trim() || undefined,
          city: formatLocation(creatorCity, creatorState, creatorCountry),
        } : {
          name: businessName,
          handle: businessWebOrInsta.startsWith('@') ? businessWebOrInsta : `@${businessName.toLowerCase().replace(/\s+/g, '')}`,
          websiteOrInstagram: businessWebOrInsta,
          whatYouSell: businessWhatYouSell,
          bio: businessBio.trim() || undefined,
          city: formatLocation(businessCity, businessState, businessCountry),
        };

        await signUp(email, password, role, extra);
        await persistAvatarAfterAuth();
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      if (accountType === 'existing') {
        setErrorMsg(err.message || 'Email or password is incorrect');
      } else {
        setErrorMsg(err.message || "Couldn't save your profile, please try again");
        setSaveFailed(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    setErrorMsg('');
    setSaveFailed(false);
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      if (isCompletionMode) {
        setStep(1);
      } else {
        setStep(2);
      }
    } else if (step === 4) {
      if (accountType === 'existing') {
        if (initialMode === 'login') onBackToHome?.();
        else setStep(2);
      } else {
        setStep(3);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col justify-between transition-colors relative overflow-hidden">
      <AmbientBackdrop />
      <header className="w-full border-b border-[var(--border-primary)] bg-[var(--header-bg)] backdrop-blur-md relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
              Hyperniche<span className="text-[var(--accent)]">.</span>
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)] hidden sm:inline">
              Creator marketplace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col justify-center relative z-10">
        <div className="flex items-center justify-between mb-6 sm:mb-8 text-[var(--text-secondary)]">
          {step > 1 ? (
            <button
              onClick={handleBack}
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{initialMode === 'login' && step === 4 ? 'Back to home' : 'Back'}</span>
            </button>
          ) : (
            onBackToHome ? (
              <button
                type="button"
                onClick={onBackToHome}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to home</span>
              </button>
            ) : <span className="text-xs font-semibold">{getStepLabel()}</span>
          )}

          <span className="text-xs font-mono font-semibold text-[var(--text-muted)]">
            {getStepNumber()}
          </span>
        </div>

        {step === 1 && (
          <div className="motion-fade-up grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-primary)] bg-[var(--bg-card)] text-[11px] font-semibold text-[var(--text-secondary)] mb-4">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
                  <span>Get started in 2 minutes</span>
                </div>
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo'] leading-tight">
                  Who are you?
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] max-w-lg leading-relaxed">
                  Choose your primary focus on the Hyperniche marketplace.
                </p>
              </div>

              {isCompletionMode && (
                <div className="text-xs font-semibold text-[var(--accent)] bg-[var(--accent-soft)] py-2.5 px-4 rounded-xl border border-[var(--accent)]/30">
                  You&apos;re signed in. Just 3 quick questions to finish setting up.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => handleStep1SelectRole('business')}
                  type="button"
                  className="group rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 text-left card-motion cursor-pointer"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--border-primary)]">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-[var(--text-primary)] font-['Archivo']">
                    I&apos;m a business owner
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                    Post campaigns, browse verified Indian creators, and hire talent with direct INR deals.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--accent)]">
                    <span>Continue as business</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>

                <button
                  onClick={() => handleStep1SelectRole('creator')}
                  type="button"
                  className="group rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] p-6 text-left card-motion cursor-pointer"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] border border-[var(--border-primary)]">
                    <User className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-[var(--text-primary)] font-['Archivo']">
                    I&apos;m a content creator
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                    Find paid brand deals, send pitches directly to verified companies, and get paid in INR.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[var(--badge-green-text)]">
                    <span>Continue as creator</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ShowcaseRotator aspectClass="aspect-[4/3] lg:aspect-[4/5]" />
            </div>
          </div>
        )}

        {/* SLIDE 2: Welcome to Hyperniche */}
        {step === 2 && (
          <div className="motion-fade-up grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
                  Welcome to Hyperniche
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                  Setting up as a {role === 'business' ? 'Business Owner' : 'Content Creator'}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => handleStep2SelectAccount('new')}
                  type="button"
                  className="p-6 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] text-left group card-motion cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] flex items-center justify-center mb-4 border border-[var(--border-primary)]">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)] font-['Archivo'] mb-1">
                    I&apos;m new here
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Set up your profile with custom details, location, and login credentials.
                  </p>
                </button>

                <button
                  onClick={() => handleStep2SelectAccount('existing')}
                  type="button"
                  className="p-6 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-card)] text-left group card-motion cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-[var(--badge-yellow-bg)] text-[var(--badge-yellow-text)] flex items-center justify-center mb-4 border border-[var(--border-primary)]">
                    <User className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold tracking-tight text-[var(--text-primary)] font-['Archivo'] mb-1">
                    I already have an account
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Sign into your existing account via email or Google to access your deals.
                  </p>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ShowcaseRotator aspectClass="aspect-[4/3] lg:aspect-[4/5]" />
            </div>
          </div>
        )}

        {/* SLIDE 3: Customizable Profile Setup + Location Picker + Pinterest-style Moodboard */}
        {step === 3 && (
          <div className="motion-fade-up grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Fully Customizable Manual Form */}
            <div className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border-primary)] rounded-2xl p-5 sm:p-6 shadow-xs">
              <div className="mb-5">
                <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] font-['Archivo']">
                  Customize your {role === 'creator' ? 'creator' : 'brand'} profile
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                  Every detail is manual and customizable — detect your location or type it in.
                </p>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center justify-between gap-3 border border-red-500/20">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                  {saveFailed && (
                    <button
                      type="button"
                      onClick={handleStep3SubmitQuestions}
                      className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleStep3SubmitQuestions} className="space-y-4">
                <div className="flex items-center gap-4">
                  <label className="relative w-16 h-16 rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-primary)] overflow-hidden cursor-pointer shrink-0 group">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Profile preview" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    ) : (
                      <span className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                        <Camera className="w-5 h-5" />
                      </span>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      onChange={(e) => handleAvatarPick(e.target.files?.[0])}
                    />
                  </label>
                  <div>
                    <p className="text-xs font-bold text-[var(--text-primary)]">Profile photo</p>
                    <p className="text-[11px] text-[var(--text-muted)]">Upload your own photo (JPG, PNG, WEBP up to 5 MB).</p>
                  </div>
                </div>

                {role === 'creator' ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                          Full / Display name
                        </label>
                        <input
                          type="text"
                          value={creatorDisplayName}
                          onChange={(e) => setCreatorDisplayName(e.target.value)}
                          placeholder="e.g. Riya Sharma"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                          Social handle *
                        </label>
                        <input
                          type="text"
                          value={creatorHandle}
                          onChange={(e) => {
                            setCreatorHandle(e.target.value);
                            if (errorMsg) { setErrorMsg(''); setSaveFailed(false); }
                          }}
                          placeholder="@yourhandle"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                          Audience size (type or pick)
                        </label>
                        <input
                          type="text"
                          list="hn-follower-options"
                          value={creatorFollowers}
                          onChange={(e) => setCreatorFollowers(e.target.value)}
                          placeholder="e.g. 25K, 120K, 10K-50K"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                        <datalist id="hn-follower-options">
                          {FOLLOWER_RANGES.map((f) => <option key={f} value={f} />)}
                        </datalist>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                          Primary niche (type or pick)
                        </label>
                        <input
                          type="text"
                          list="hn-niche-options"
                          value={creatorNiche}
                          onChange={(e) => setCreatorNiche(e.target.value)}
                          placeholder="e.g. Fashion, Tech, Custom..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                        <datalist id="hn-niche-options">
                          {CATEGORIES.map((c) => <option key={c.id} value={c.name} />)}
                        </datalist>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                        Short bio (optional)
                      </label>
                      <textarea
                        rows={2}
                        value={creatorBio}
                        onChange={(e) => setCreatorBio(e.target.value)}
                        placeholder="Describe your content style, audience, and ideal brand collabs..."
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none"
                      />
                    </div>

                    <LocationPicker
                      city={creatorCity}
                      stateName={creatorState}
                      country={creatorCountry}
                      onChange={({ city, stateName, country }) => {
                        setCreatorCity(city);
                        setCreatorState(stateName);
                        setCreatorCountry(country);
                      }}
                    />
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                          Business / Brand name *
                        </label>
                        <input
                          type="text"
                          value={businessName}
                          onChange={(e) => {
                            setBusinessName(e.target.value);
                            if (errorMsg) { setErrorMsg(''); setSaveFailed(false); }
                          }}
                          placeholder="e.g. Kanso Wear, Veda Botanics"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                          Website or social handle *
                        </label>
                        <input
                          type="text"
                          value={businessWebOrInsta}
                          onChange={(e) => {
                            setBusinessWebOrInsta(e.target.value);
                            if (errorMsg) { setErrorMsg(''); setSaveFailed(false); }
                          }}
                          placeholder="e.g. kansowear.in or @kansowear"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                        Industry / What you sell (type or pick)
                      </label>
                      <input
                        type="text"
                        list="hn-business-options"
                        value={businessWhatYouSell}
                        onChange={(e) => setBusinessWhatYouSell(e.target.value)}
                        placeholder="e.g. Skincare, SaaS, Apparel..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                      />
                      <datalist id="hn-business-options">
                        {BUSINESS_SELL_OPTIONS.map((opt) => <option key={opt} value={opt} />)}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                        About your brand (optional)
                      </label>
                      <textarea
                        rows={2}
                        value={businessBio}
                        onChange={(e) => setBusinessBio(e.target.value)}
                        placeholder="What products do you launch and what kind of creators do you partner with?"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none"
                      />
                    </div>

                    <LocationPicker
                      city={businessCity}
                      stateName={businessState}
                      country={businessCountry}
                      onChange={({ city, stateName, country }) => {
                        setBusinessCity(city);
                        setBusinessState(stateName);
                        setBusinessCountry(country);
                      }}
                    />
                  </>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-bold hover:bg-[var(--accent)] hover:text-white shadow-xs flex items-center justify-center gap-2 mt-4 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Saving profile...</span>
                  ) : isCompletionMode ? (
                    <>
                      <span>Save profile & launch</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>Continue to account setup</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Pinterest-style Masonry Visual Inspiration Board */}
            <aside className="hidden lg:block lg:col-span-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Creator ecosystem preview
                </span>
                <span className="text-[11px] font-semibold text-[var(--accent)]">
                  Live campaigns
                </span>
              </div>
              <div className="columns-2 gap-3 space-y-3">
                {MOODBOARD_PINS.map((pin) => (
                  <div
                    key={pin.label}
                    className={`break-inside-avoid group relative rounded-2xl overflow-hidden border border-[var(--border-primary)] bg-[var(--bg-card)] card-motion ${pin.aspect}`}
                  >
                    <img
                      src={pin.img}
                      alt={pin.label}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="absolute bottom-2.5 left-2.5 right-2.5 text-[11px] font-bold text-white leading-tight">
                      {pin.label}
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        )}

        {/* SLIDE 4: Create account / Log in / Forgot Password / Google Sign-In */}
        {step === 4 && (
          <div className="motion-fade-up grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
            <div className="lg:col-span-6 w-full max-w-md mx-auto bg-[var(--bg-card)] border border-[var(--border-primary)] rounded-2xl p-6 sm:p-7 shadow-xs">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] font-['Archivo']">
                {isForgotMode
                  ? 'Reset your password'
                  : accountType === 'new'
                  ? 'Create your account'
                  : 'Log into Hyperniche'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                {isForgotMode
                  ? 'Enter your registered email and we will send a secure reset link.'
                  : accountType === 'new'
                  ? 'Your profile data will be securely saved to your account.'
                  : role === 'business'
                  ? 'Enter your credentials to manage your brand deals.'
                  : 'Enter your credentials to manage your applications and deals.'}
              </p>
            </div>

            {isForgotMode ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setErrorMsg('');
                  setResetSentMsg('');
                  setIsSubmitting(true);
                  try {
                    await requestPasswordReset(email);
                    setResetSentMsg('Password reset link sent! Check your inbox and spam folder.');
                  } catch (err: any) {
                    setErrorMsg(err.message || 'Could not send reset email.');
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-[var(--text-primary)]">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="name@domain.com"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </div>

                {resetSentMsg && (
                  <div className="p-3 rounded-xl bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] text-xs font-semibold border border-[var(--border-primary)]">
                    {resetSentMsg}
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2 border border-red-500/20">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:opacity-95 shadow-2xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{isSubmitting ? 'Sending reset link...' : 'Send reset link'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsForgotMode(false);
                    setErrorMsg('');
                    setResetSentMsg('');
                  }}
                  className="w-full py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  ← Back to Sign In
                </button>
              </form>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={async () => {
                    setErrorMsg('');
                    setIsSubmitting(true);
                    try {
                      const pending =
                        accountType === 'new'
                          ? role === 'creator'
                            ? {
                                name: creatorDisplayName.trim() || creatorHandle.replace('@', '') || undefined,
                                handle: creatorHandle ? (creatorHandle.startsWith('@') ? creatorHandle : `@${creatorHandle}`) : undefined,
                                followers: creatorFollowers,
                                niche: creatorNiche,
                                bio: creatorBio.trim() || undefined,
                                city: formatLocation(creatorCity, creatorState, creatorCountry),
                              }
                            : {
                                name: businessName || undefined,
                                websiteOrInstagram: businessWebOrInsta || undefined,
                                whatYouSell: businessWhatYouSell,
                                bio: businessBio.trim() || undefined,
                                city: formatLocation(businessCity, businessState, businessCountry),
                              }
                          : undefined;
                      await signInWithGoogle(role, pending);
                    } catch (err: any) {
                      setErrorMsg(err.message || 'Google sign-in failed.');
                      setIsSubmitting(false);
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs font-bold hover:border-[var(--accent)] flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <div className="my-4 flex items-center gap-3">
                  <div className="flex-1 h-px bg-[var(--border-primary)]" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">or</span>
                  <div className="flex-1 h-px bg-[var(--border-primary)]" />
                </div>

                <form onSubmit={handleStep4AuthSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 text-[var(--text-primary)]">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) { setErrorMsg(''); setSaveFailed(false); }
                      }}
                      placeholder="name@domain.com"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-[var(--text-primary)]">
                        Password
                      </label>
                      {accountType === 'existing' && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsForgotMode(true);
                            setErrorMsg('');
                            setResetSentMsg('');
                          }}
                          className="text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errorMsg) { setErrorMsg(''); setSaveFailed(false); }
                      }}
                      placeholder="••••••••"
                      required
                      minLength={8}
                      className={`w-full px-3.5 py-2.5 rounded-xl border ${
                        password.length > 0 && password.length < 8
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-[var(--border-primary)] focus:ring-[var(--accent)]'
                      } bg-[var(--input-bg)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2`}
                    />
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[10px] text-[var(--text-muted)]">
                        Minimum 8 characters
                      </span>
                      {password.length > 0 && password.length < 8 && (
                        <span className="text-[11px] font-semibold text-red-600 dark:text-red-400">
                          Password is too short (minimum 8 characters)
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:opacity-95 shadow-2xs flex items-center justify-center gap-2 mt-4 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span>Processing...</span>
                    ) : accountType === 'new' ? (
                      <>
                        <span>Create account & launch</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        <span>Sign in</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {errorMsg && (
                    <div className="mt-3 p-3 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center justify-between gap-3 border border-red-500/20">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                      {saveFailed && (
                        <button
                          type="button"
                          onClick={handleStep4AuthSubmit}
                          className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-xs font-bold cursor-pointer shrink-0"
                        >
                          Retry
                        </button>
                      )}
                    </div>
                  )}
                </form>
              </>
            )}
            </div>

            <div className="lg:col-span-6">
              <ShowcaseRotator aspectClass="aspect-[4/3] lg:aspect-[5/4]" />
            </div>
          </div>
        )}

      </main>

      {/* Streetwear Minimal Footer note */}
      <footer className="w-full border-t border-[var(--border-primary)] py-4 text-center text-[11px] font-semibold text-[var(--text-muted)]">
        <span>Hyperniche direct commerce • All amounts in Indian Rupees (₹)</span>
      </footer>

    </div>
  );
};
