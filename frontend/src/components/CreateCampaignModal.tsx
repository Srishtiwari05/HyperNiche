import React, { useState } from 'react';
import { useMarketplace } from '../context/MarketplaceContext';
import { Campaign } from '../types';
import { CATEGORIES } from '../config/categories';
import { X, Check, AlertCircle, ImagePlus, ArrowRight } from 'lucide-react';
import { uploadMedia } from '../lib/storage';
import { toIsoDate } from '../lib/utils';

interface CreateCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCampaign?: Campaign;
}

export const TARGET_PLATFORMS = [
  'Instagram Reels',
  'Instagram Stories',
  'Instagram Posts',
  'YouTube Videos',
  'YouTube Shorts',
  'Facebook',
  'X (Twitter)',
  'LinkedIn',
  'Snapchat',
  'ShareChat',
  'Moj',
] as const;

const BUDGET_PRESETS = [
  { label: '₹10K – ₹50K', value: '25000' },
  { label: '₹5K – ₹10K', value: '7500' },
  { label: '₹50K – ₹1L', value: '75000' },
  { label: '₹1L+', value: '125000' },
  { label: 'Custom amount', value: 'custom' },
];

export const CreateCampaignModal: React.FC<CreateCampaignModalProps> = ({
  isOpen,
  onClose,
  initialCampaign,
}) => {
  const { createCampaign, updateCampaign } = useMarketplace();
  const isEditing = Boolean(initialCampaign);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState(initialCampaign?.title ?? '');
  const [category, setCategory] = useState(initialCampaign?.category ?? CATEGORIES[0].name);
  const [budgetPreset, setBudgetPreset] = useState<string>(initialCampaign ? 'custom' : '25000');
  const [budget, setBudget] = useState(initialCampaign ? String(initialCampaign.budget) : '25000');
  const [collabType, setCollabType] = useState<'Paid' | 'Gifted' | 'Both'>('Paid');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(
    initialCampaign?.platforms?.length ? initialCampaign.platforms : ['Instagram Reels']
  );
  const [deadline, setDeadline] = useState(
    toIsoDate(initialCampaign?.deadline || initialCampaign?.submissionDeadline) || ''
  );
  const [contentType, setContentType] = useState(
    initialCampaign?.contentType ?? '1x 60s Reel + 2x Stories'
  );
  const [description, setDescription] = useState(initialCampaign?.description ?? '');
  const [requirements, setRequirements] = useState(initialCampaign?.requirements ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(initialCampaign?.imageUrl || '');

  if (!isOpen) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const togglePlatform = (p: string) => {
    setError('');
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleBudgetPresetChange = (val: string) => {
    setBudgetPreset(val);
    if (val !== 'custom') setBudget(val);
  };

  const validateAndGo = (target: 1 | 2 | 3) => {
    setError('');
    if (target >= 2) {
      if (!title.trim() || !description.trim()) {
        setError('Please enter a campaign title and description.');
        return;
      }
      const parsedBudget = parseFloat(budget);
      if (isNaN(parsedBudget) || parsedBudget <= 0) {
        setError('Please enter a valid positive budget in ₹.');
        return;
      }
    }
    if (target === 3) {
      if (selectedPlatforms.length === 0) {
        setError('Please select at least one target platform.');
        return;
      }
      if (!deadline) {
        setError('Please select a submission deadline.');
        return;
      }
      if (deadline < todayStr) {
        setError('Submission deadline cannot be in the past.');
        return;
      }
    }
    setStep(target);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedBudget = parseFloat(budget);
    if (isNaN(parsedBudget) || parsedBudget <= 0) {
      setError('Please enter a valid positive budget amount in ₹.');
      return;
    }
    if (!title.trim() || !description.trim()) {
      setError('Please fill in all required fields.');
      return;
    }
    if (selectedPlatforms.length === 0) {
      setError('Please select at least one target platform.');
      return;
    }
    if (!deadline || deadline < todayStr) {
      setError('Please select today or a future submission deadline.');
      return;
    }

    const isoDeadline = toIsoDate(deadline) || deadline;
    setIsSubmitting(true);
    try {
      let imageUrl = initialCampaign?.imageUrl || '';
      if (imageFile) {
        imageUrl = await uploadMedia(imageFile, 'campaigns');
      }

      const payload = {
        title: title.trim(),
        category,
        budget: parsedBudget,
        platforms: selectedPlatforms,
        platform: selectedPlatforms.join(', '),
        deadline: isoDeadline,
        contentType: `${collabType} • ${contentType.trim()}`,
        description: description.trim(),
        requirements: requirements.trim() || undefined,
        imageUrl,
      };

      if (isEditing && initialCampaign) {
        await updateCampaign(initialCampaign.id, payload);
      } else {
        await createCampaign({ ...payload, status: 'open' });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to publish campaign. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[var(--modal-overlay)]">
      <div className="bg-[var(--bg-card)] border border-[var(--border-primary)] text-[var(--text-primary)] rounded-2xl max-w-2xl w-full shadow-lg overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-5 pb-3">
          <h3 className="text-lg sm:text-xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
            {isEditing ? 'Edit Campaign' : 'Post a Campaign'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Step Stepper matching Screen 3 */}
        <div className="px-5 sm:px-6 pb-4 flex items-center gap-3 text-xs font-semibold">
          {[
            { num: 1 as const, label: 'Basic Details' },
            { num: 2 as const, label: 'Requirements' },
            { num: 3 as const, label: 'Review & Publish' },
          ].map((item, idx) => (
            <React.Fragment key={item.num}>
              <button
                type="button"
                onClick={() => validateAndGo(item.num)}
                className="inline-flex items-center gap-2 cursor-pointer shrink-0"
              >
                <span
                  className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[11px] font-bold ${
                    step === item.num
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                      : step > item.num
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--bg-card-subtle)] text-[var(--text-secondary)] border border-[var(--border-primary)]'
                  }`}
                >
                  {step > item.num ? <Check className="w-3.5 h-3.5" /> : item.num}
                </span>
                <span className={step === item.num ? 'text-[var(--text-primary)] font-bold' : 'text-[var(--text-muted)] hidden sm:inline'}>
                  {item.label}
                </span>
              </button>
              {idx < 2 && <div className="flex-1 h-px bg-[var(--border-primary)]" />}
            </React.Fragment>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-5 sm:px-6 pb-5 pt-2">
            {error && (
              <div className="mb-3 p-2.5 rounded-lg bg-[var(--badge-pink-bg)] text-[var(--badge-pink-text)] text-xs font-semibold flex items-center gap-2 border border-[var(--border-primary)]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* STEP 1: Basic Details matching Screen 3 */}
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                      Campaign Title *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter campaign title..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)] cursor-pointer"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                      Description *
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your campaign in detail..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold mb-1.5 text-[var(--text-primary)]">
                      Budget Range
                    </label>
                    <select
                      value={budgetPreset}
                      onChange={(e) => handleBudgetPresetChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)] cursor-pointer"
                    >
                      {BUDGET_PRESETS.map((preset) => (
                        <option key={preset.label} value={preset.value}>{preset.label}</option>
                      ))}
                    </select>
                    {budgetPreset === 'custom' && (
                      <input
                        type="number"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder="Enter INR amount"
                        className="mt-2 w-full px-3.5 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-2 text-[var(--text-primary)]">
                      Collaboration Type
                    </label>
                    <div className="flex items-center gap-4">
                      {(['Paid', 'Gifted', 'Both'] as const).map((type) => (
                        <label key={type} className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
                          <input
                            type="radio"
                            name="collabType"
                            checked={collabType === type}
                            onChange={() => setCollabType(type)}
                            className="accent-[#171717]"
                          />
                          <span>{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Requirements */}
            {step === 2 && (
              <div className="space-y-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[var(--text-primary)]">Target Platforms *</label>
                    <span className="text-[11px] text-[var(--text-muted)]">{selectedPlatforms.length} selected</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TARGET_PLATFORMS.map((plat) => {
                      const active = selectedPlatforms.includes(plat);
                      return (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => togglePlatform(plat)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                            active
                              ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                              : 'bg-[var(--input-bg)] text-[var(--text-secondary)] border-[var(--border-primary)]'
                          }`}
                        >
                          {plat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1 text-[var(--text-primary)]">Deliverable Format *</label>
                    <input
                      type="text"
                      value={contentType}
                      onChange={(e) => setContentType(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1 text-[var(--text-primary)]">Submission Deadline *</label>
                    <input
                      type="date"
                      value={deadline}
                      min={todayStr}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-bold mb-1 text-[var(--text-primary)]">Creator Requirements (Optional)</label>
                    <input
                      type="text"
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="e.g. Min 15K followers, clean aesthetic"
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--input-bg)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-primary)] cursor-pointer">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-6 h-6 rounded object-cover shrink-0" />
                    ) : (
                      <ImagePlus className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {imagePreview ? 'Replace cover image' : 'Upload cover image'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (imagePreview && imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
                        setImageFile(file);
                        setImagePreview(URL.createObjectURL(file));
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* STEP 3: Review & Publish */}
            {step === 3 && (
              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)] font-medium">Title</span>
                  <span className="font-bold text-[var(--text-primary)]">{title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)] font-medium">Category & Type</span>
                  <span className="font-semibold text-[var(--text-primary)]">{category} • {collabType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)] font-medium">Budget</span>
                  <span className="font-bold text-[var(--accent)]">₹{Number(budget || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)] font-medium">Deadline</span>
                  <span className="font-semibold text-[var(--text-primary)]">{deadline}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[var(--text-muted)] font-medium">Platforms</span>
                  <span className="font-semibold text-[var(--text-primary)] text-right">{selectedPlatforms.join(', ')}</span>
                </div>
                <div className="pt-2 border-t border-[var(--border-primary)] text-[var(--text-secondary)]">
                  {description}
                </div>
              </div>
            )}
          </div>

          {/* Footer matching Screen 3 */}
          <div className="px-5 sm:px-6 py-4 border-t border-[var(--border-primary)] flex items-center justify-between">
            <button
              type="button"
              onClick={step === 1 ? onClose : () => { setError(''); setStep((s) => (s === 3 ? 2 : 1)); }}
              className="px-4 py-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-card)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              {step === 1 ? 'Cancel' : 'Back'}
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => validateAndGo((step + 1) as 2 | 3)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                <span>{isSubmitting ? 'Publishing...' : isEditing ? 'Save Changes' : 'Publish Campaign'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
