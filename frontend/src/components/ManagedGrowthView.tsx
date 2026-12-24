import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import {
  BillingCycle,
  CORE_SERVICES,
  DEFAULT_GROWTH_PLANS,
  GrowthPlan,
  PLAN_COMPARISON_ROWS,
  PlanCode,
} from '../config/managedGrowthPlans';
import {
  AlertCircle,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

interface Subscription {
  id: string;
  brandId: string;
  brandName: string;
  brandEmail?: string;
  planCode: PlanCode;
  billingCycle: BillingCycle;
  status: string;
  amountInr: number;
  accountManagerName?: string;
  accountManagerEmail?: string;
  assignedTeam?: string;
  enterpriseNotes?: string;
  startedAt?: string;
  renewsAt?: string;
}

interface Brief {
  id: string;
  subscriptionId: string;
  brandId: string;
  title: string;
  serviceCategory: string;
  description: string;
  priority: string;
  status: string;
  targetDate?: string;
  createdAt?: string;
}

interface Deliverable {
  id: string;
  subscriptionId: string;
  brandId: string;
  title: string;
  deliverableType: string;
  summary?: string;
  ownerName?: string;
  dueDate?: string;
  status: string;
  clientNote?: string;
}

interface GrowthMsg {
  id: string;
  subscriptionId: string;
  senderName: string;
  senderRole: string;
  body: string;
  createdAt?: string;
}

interface GrowthReport {
  id: string;
  subscriptionId: string;
  periodLabel: string;
  totalReach: number;
  engagementRate: number;
  leadsGenerated: number;
  roas: number;
  highlights?: string;
  createdAt?: string;
}

const SERVICE_CATEGORIES = [
  'Digital Strategy',
  'Creator Campaign',
  'Social Media',
  'Content Production',
  'Paid Ads',
  'Community Growth',
  'Analytics & Report',
];

function formatInr(amount: number) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export const ManagedGrowthView: React.FC = () => {
  const { userProfile } = useAuth();
  const isAdmin = String(userProfile?.role || '').toUpperCase() === 'ADMIN';

  const [activeTab, setActiveTab] = useState<'plans' | 'dashboard' | 'agency'>(
    isAdmin ? 'agency' : 'plans'
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');
  const [plans, setPlans] = useState<GrowthPlan[]>(DEFAULT_GROWTH_PLANS);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [messages, setMessages] = useState<GrowthMsg[]>([]);
  const [reports, setReports] = useState<GrowthReport[]>([]);

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Enterprise inquiry modal
  const [enterpriseOpen, setEnterpriseOpen] = useState(false);
  const [enterpriseNotes, setEnterpriseNotes] = useState('');

  // Brief form
  const [briefTitle, setBriefTitle] = useState('');
  const [briefCategory, setBriefCategory] = useState(SERVICE_CATEGORIES[1]);
  const [briefPriority, setBriefPriority] = useState('NORMAL');
  const [briefTargetDate, setBriefTargetDate] = useState('');
  const [briefDescription, setBriefDescription] = useState('');

  // Brand chat
  const [chatInput, setChatInput] = useState('');

  // Agency/Admin state
  const [adminOverview, setAdminOverview] = useState<{
    activeSubscribers: number;
    pendingEnterprise: number;
    estimatedMrrInr: number;
    openBriefs: number;
    subscriptions: Subscription[];
    briefs: Brief[];
    deliverables: Deliverable[];
    reports: GrowthReport[];
  } | null>(null);
  const [selectedSubId, setSelectedSubId] = useState<string>('');
  const [adminMessages, setAdminMessages] = useState<GrowthMsg[]>([]);
  const [adminReply, setAdminReply] = useState('');
  const [amName, setAmName] = useState('');
  const [amEmail, setAmEmail] = useState('');
  const [amTeam, setAmTeam] = useState('');
  const [newDelivTitle, setNewDelivTitle] = useState('');
  const [newDelivType, setNewDelivType] = useState('CAMPAIGN');
  const [newDelivDue, setNewDelivDue] = useState('');
  const [newDelivSummary, setNewDelivSummary] = useState('');
  const [repPeriod, setRepPeriod] = useState('December 2026');
  const [repReach, setRepReach] = useState('125000');
  const [repEng, setRepEng] = useState('4.8');
  const [repLeads, setRepLeads] = useState('340');
  const [repRoas, setRepRoas] = useState('3.4');
  const [repHighlights, setRepHighlights] = useState('');

  const showNotice = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 5000);
  };

  async function loadBrandData() {
    const [planRows, subRes] = await Promise.all([
      api.getGrowthPlans().catch(() => DEFAULT_GROWTH_PLANS),
      api.getMyGrowthSubscription().catch(() => null),
    ]);
    if (Array.isArray(planRows) && planRows.length) setPlans(planRows);
    setSubscription(subRes);
    if (subRes) {
      const [bRows, dRows, mRows, rRows] = await Promise.all([
        api.getMyGrowthBriefs().catch(() => []),
        api.getMyGrowthDeliverables().catch(() => []),
        api.getMyGrowthMessages().catch(() => []),
        api.getMyGrowthReports().catch(() => []),
      ]);
      setBriefs(Array.isArray(bRows) ? bRows : []);
      setDeliverables(Array.isArray(dRows) ? dRows : []);
      setMessages(Array.isArray(mRows) ? mRows : []);
      setReports(Array.isArray(rRows) ? rRows : []);
    }
  }

  async function loadAdminData() {
    const overview = await api.getGrowthAdminOverview();
    setAdminOverview(overview);
    if (!selectedSubId && overview?.subscriptions?.length) {
      setSelectedSubId(overview.subscriptions[0].id);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await loadBrandData();
        if (isAdmin && active) {
          await loadAdminData().catch(() => null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || !selectedSubId || !adminOverview) return;
    const sub = adminOverview.subscriptions.find((s) => s.id === selectedSubId);
    if (sub) {
      setAmName(sub.accountManagerName || '');
      setAmEmail(sub.accountManagerEmail || '');
      setAmTeam(sub.assignedTeam || '');
    }
    api.adminGetGrowthMessages(selectedSubId)
      .then((rows) => setAdminMessages(Array.isArray(rows) ? rows : []))
      .catch(() => setAdminMessages([]));
  }, [isAdmin, selectedSubId, adminOverview]);

  async function handleSubscribe(plan: GrowthPlan) {
    if (plan.code === 'ENTERPRISE') {
      setEnterpriseOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await api.subscribeGrowthPlan({
        planCode: plan.code,
        billingCycle,
      });
      await loadBrandData();
      setActiveTab('dashboard');
      showNotice('success', `Subscribed to ${plan.name} (${billingCycle.toLowerCase()}).`);
    } catch (err: any) {
      showNotice('error', err.message || 'Could not update subscription.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEnterpriseSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!enterpriseNotes.trim()) {
      showNotice('error', 'Please share your goals and requirements.');
      return;
    }
    setSubmitting(true);
    try {
      await api.subscribeGrowthPlan({
        planCode: 'ENTERPRISE',
        billingCycle,
        enterpriseNotes: enterpriseNotes.trim(),
      });
      setEnterpriseOpen(false);
      setEnterpriseNotes('');
      await loadBrandData();
      setActiveTab('dashboard');
      showNotice('success', 'Enterprise inquiry submitted. Our growth partner will reach out shortly.');
    } catch (err: any) {
      showNotice('error', err.message || 'Could not submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelSubscription() {
    if (!window.confirm('Cancel your active Managed Growth subscription?')) return;
    setSubmitting(true);
    try {
      await api.cancelGrowthSubscription();
      await loadBrandData();
      showNotice('success', 'Subscription cancelled.');
    } catch (err: any) {
      showNotice('error', err.message || 'Could not cancel subscription.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateBrief(e: React.FormEvent) {
    e.preventDefault();
    if (!briefTitle.trim() || !briefDescription.trim()) return;
    setSubmitting(true);
    try {
      await api.createGrowthBrief({
        title: briefTitle.trim(),
        serviceCategory: briefCategory,
        priority: briefPriority,
        targetDate: briefTargetDate || undefined,
        description: briefDescription.trim(),
      });
      setBriefTitle('');
      setBriefDescription('');
      setBriefTargetDate('');
      await loadBrandData();
      showNotice('success', 'Brief submitted to your Hyperniche account manager.');
    } catch (err: any) {
      showNotice('error', err.message || 'Could not submit brief.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReviewDeliverable(id: string, approved: boolean) {
    const note = approved ? 'Approved by brand' : window.prompt('What changes would you like?') || 'Revisions requested';
    try {
      await api.reviewGrowthDeliverable(id, { approved, note });
      await loadBrandData();
      showNotice('success', approved ? 'Deliverable approved.' : 'Revision request sent.');
    } catch (err: any) {
      showNotice('error', err.message || 'Could not update deliverable.');
    }
  }

  async function handleSendBrandMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    try {
      await api.postGrowthMessage(chatInput.trim());
      setChatInput('');
      const rows = await api.getMyGrowthMessages();
      setMessages(Array.isArray(rows) ? rows : []);
    } catch (err: any) {
      showNotice('error', err.message || 'Message could not be sent.');
    }
  }

  async function handleAdminAssignTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSubId) return;
    try {
      await api.adminUpdateGrowthSubscription(selectedSubId, {
        status: 'ACTIVE',
        accountManagerName: amName,
        accountManagerEmail: amEmail,
        assignedTeam: amTeam,
      });
      await loadAdminData();
      showNotice('success', 'Account manager & team updated.');
    } catch (err: any) {
      showNotice('error', err.message || 'Could not update subscription.');
    }
  }

  async function handleAdminCreateDeliverable(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSubId || !newDelivTitle.trim()) return;
    try {
      await api.adminCreateGrowthDeliverable({
        subscriptionId: selectedSubId,
        title: newDelivTitle.trim(),
        deliverableType: newDelivType,
        summary: newDelivSummary.trim() || undefined,
        dueDate: newDelivDue || undefined,
      });
      setNewDelivTitle('');
      setNewDelivSummary('');
      setNewDelivDue('');
      await loadAdminData();
      showNotice('success', 'Deliverable added to client timeline.');
    } catch (err: any) {
      showNotice('error', err.message || 'Could not create deliverable.');
    }
  }

  async function handleAdminCreateReport(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSubId || !repPeriod.trim()) return;
    try {
      await api.adminCreateGrowthReport({
        subscriptionId: selectedSubId,
        periodLabel: repPeriod.trim(),
        totalReach: Number(repReach) || 0,
        engagementRate: Number(repEng) || 0,
        leadsGenerated: Number(repLeads) || 0,
        roas: Number(repRoas) || 0,
        highlights: repHighlights.trim() || undefined,
      });
      setRepHighlights('');
      await loadAdminData();
      showNotice('success', 'Growth report published.');
    } catch (err: any) {
      showNotice('error', err.message || 'Could not publish report.');
    }
  }

  async function handleAdminSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSubId || !adminReply.trim()) return;
    try {
      await api.adminPostGrowthMessage(selectedSubId, adminReply.trim());
      setAdminReply('');
      const rows = await api.adminGetGrowthMessages(selectedSubId);
      setAdminMessages(Array.isArray(rows) ? rows : []);
    } catch (err: any) {
      showNotice('error', err.message || 'Could not send reply.');
    }
  }

  const activePlanInfo = plans.find((p) => p.code === subscription?.planCode);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 transition-colors">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-[var(--border-primary)]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="w-3 h-3" /> Agency Retainer
            </span>
            <span className="text-xs text-[var(--text-muted)] font-mono">
              Separate from self-service marketplace
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] font-['Archivo']">
            Hyperniche Managed Growth
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
            Outsource strategy, creator campaigns, social media, content production, paid ads, and monthly analytics to a dedicated Hyperniche growth team.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('plans')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'plans'
                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                : 'border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Plans & Services
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                : 'border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Brand Dashboard
          </button>
          {isAdmin && (
            <button
              onClick={() => setActiveTab('agency')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                activeTab === 'agency'
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-[var(--border-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Agency Admin
            </button>
          )}
        </div>
      </div>

      {/* Commercial agency showcase strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { img: '/images/fashion.jpg', tag: 'Brand Campaigns', title: 'Creative Production & Casting' },
          { img: '/images/arjun-tech.jpg', tag: 'Performance & Tech', title: 'Creator Launches at Scale' },
          { img: '/images/ritu-culinary.jpg', tag: 'D2C & Lifestyle', title: 'Content Strategy & Growth' },
        ].map((item) => (
          <div
            key={item.title}
            className="group relative rounded-2xl overflow-hidden border border-[var(--border-primary)] aspect-[16/9] card-motion bg-[var(--bg-card)]"
          >
            <img
              src={item.img}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute bottom-3 left-3.5 right-3.5">
              <span className="inline-block px-2 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider mb-1">
                {item.tag}
              </span>
              <div className="text-sm font-black text-white font-['Archivo'] leading-tight">
                {item.title}
              </div>
            </div>
          </div>
        ))}
      </div>

      {feedback && (
        <div
          role="alert"
          className={`mb-6 p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] border-[var(--badge-green-text)]/30'
              : 'bg-red-500/10 text-red-500 border-red-500/30'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-xs font-semibold text-[var(--text-muted)]">
          Loading Managed Growth workspace...
        </div>
      ) : null}

      {/* TAB 1: PLANS & COMPARISON */}
      {!loading && activeTab === 'plans' && (
        <div className="space-y-10">
          {/* Core Services Grid */}
          <section>
            <h2 className="text-lg font-black text-[var(--text-primary)] font-['Archivo'] mb-4">
              8 Core Growth Services
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {CORE_SERVICES.map((svc) => (
                <div
                  key={svc.title}
                  className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] shadow-2xs"
                >
                  <h3 className="text-xs font-bold text-[var(--text-primary)] mb-1">{svc.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{svc.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Billing Cycle Toggle + Plan Cards */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-black text-[var(--text-primary)] font-['Archivo']">
                  Subscription Plans
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Upgrade, downgrade, or renew anytime. Quarterly plans save 10%.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)]">
                {(['MONTHLY', 'QUARTERLY'] as BillingCycle[]).map((cycle) => (
                  <button
                    key={cycle}
                    onClick={() => setBillingCycle(cycle)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      billingCycle === cycle
                        ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {cycle === 'MONTHLY' ? 'Monthly' : 'Quarterly (-10%)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {plans.map((plan) => {
                const isCurrent =
                  subscription?.status === 'ACTIVE' &&
                  subscription.planCode === plan.code &&
                  subscription.billingCycle === billingCycle;
                const price =
                  billingCycle === 'QUARTERLY' ? plan.quarterlyPriceInr : plan.monthlyPriceInr;

                return (
                  <div
                    key={plan.code}
                    className={`p-5 rounded-2xl bg-[var(--bg-card)] border flex flex-col justify-between shadow-2xs ${
                      plan.popular
                        ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]/30'
                        : 'border-[var(--border-primary)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="text-base font-black text-[var(--text-primary)] font-['Archivo']">
                          {plan.name}
                        </h3>
                        {plan.popular && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[var(--accent)] text-white">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                        {plan.tagline}
                      </p>
                      <div className="mb-4 pb-4 border-b border-[var(--border-primary)]">
                        {plan.code === 'ENTERPRISE' ? (
                          <div className="text-2xl font-black text-[var(--text-primary)] font-['Archivo']">
                            Custom
                          </div>
                        ) : (
                          <>
                            <div className="text-2xl font-black text-[var(--text-primary)] font-['Archivo']">
                              {formatInr(price)}
                            </div>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              per {billingCycle === 'QUARTERLY' ? 'quarter' : 'month'} + GST
                            </span>
                          </>
                        )}
                      </div>
                      <ul className="space-y-2 mb-6">
                        {plan.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                            <Check className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      disabled={submitting || isCurrent}
                      onClick={() => handleSubscribe(plan)}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-opacity cursor-pointer disabled:opacity-60 ${
                        plan.popular
                          ? 'bg-[var(--accent)] text-white hover:opacity-95'
                          : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:opacity-90'
                      }`}
                    >
                      {isCurrent
                        ? 'Current Plan'
                        : plan.code === 'ENTERPRISE'
                        ? 'Request Custom Package'
                        : subscription?.status === 'ACTIVE'
                        ? 'Switch to Plan'
                        : 'Subscribe Now'}
                    </button>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] text-[var(--text-muted)]">
              Preview mode: plan activation updates your workspace immediately; live Razorpay subscription billing is not yet wired.
            </p>
          </section>

          {/* Service Comparison Table */}
          <section className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] overflow-hidden">
            <div className="p-5 border-b border-[var(--border-primary)]">
              <h2 className="text-base font-black text-[var(--text-primary)] font-['Archivo']">
                Plan Comparison
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-primary)] bg-[var(--input-bg)]">
                  <tr>
                    <th className="p-3.5 font-bold text-[var(--text-primary)]">Capability</th>
                    <th className="p-3.5 font-bold text-[var(--text-primary)]">Starter</th>
                    <th className="p-3.5 font-bold text-[var(--accent)]">Growth</th>
                    <th className="p-3.5 font-bold text-[var(--text-primary)]">Scale</th>
                    <th className="p-3.5 font-bold text-[var(--text-primary)]">Enterprise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-primary)]">
                  {PLAN_COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="p-3.5 font-semibold text-[var(--text-primary)]">{row.feature}</td>
                      <td className="p-3.5 text-[var(--text-secondary)]">{row.STARTER}</td>
                      <td className="p-3.5 font-semibold text-[var(--text-primary)]">{row.GROWTH}</td>
                      <td className="p-3.5 text-[var(--text-secondary)]">{row.SCALE}</td>
                      <td className="p-3.5 text-[var(--text-secondary)]">{row.ENTERPRISE}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: BRAND MANAGEMENT DASHBOARD */}
      {!loading && activeTab === 'dashboard' && (
        <div className="space-y-6">
          {!subscription ? (
            <div className="p-10 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] text-center space-y-3">
              <Briefcase className="w-8 h-8 mx-auto text-[var(--accent)]" />
              <h2 className="text-lg font-black text-[var(--text-primary)] font-['Archivo']">
                No active Managed Growth plan yet
              </h2>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                Subscribe to a Managed Growth tier to unlock your dedicated account manager, briefs workspace, deliverables timeline, and monthly growth reports.
              </p>
              <button
                onClick={() => setActiveTab('plans')}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer"
              >
                Compare plans
              </button>
            </div>
          ) : (
            <>
              {/* Active Subscription & Account Manager Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[var(--badge-green-bg)] text-[var(--badge-green-text)]">
                        {subscription.status}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {subscription.billingCycle}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-[var(--text-primary)] font-['Archivo']">
                      {activePlanInfo?.name || subscription.planCode}
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      {subscription.amountInr > 0 ? `${formatInr(subscription.amountInr)} / ${subscription.billingCycle === 'QUARTERLY' ? 'quarter' : 'month'}` : 'Custom enterprise pricing'}
                      {subscription.renewsAt ? ` · Renews ${new Date(subscription.renewsAt).toLocaleDateString('en-IN')}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveTab('plans')}
                      className="px-3.5 py-2 rounded-xl border border-[var(--border-primary)] text-xs font-bold text-[var(--text-primary)] cursor-pointer hover:border-[var(--accent)]"
                    >
                      Change / Renew
                    </button>
                    {subscription.status === 'ACTIVE' && (
                      <button
                        onClick={handleCancelSubscription}
                        className="px-3.5 py-2 rounded-xl border border-[var(--border-primary)] text-xs font-bold text-red-500 cursor-pointer hover:bg-red-500/10"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)] mb-2">
                    <UserCheck className="w-4 h-4 text-[var(--accent)]" /> Assigned Account Manager
                  </div>
                  <div className="text-base font-black text-[var(--text-primary)] font-['Archivo']">
                    {subscription.accountManagerName || 'Assigning shortly'}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">{subscription.accountManagerEmail || 'growth@hyperniche.in'}</div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-1.5">
                    {subscription.assignedTeam || 'Strategy · Creator Ops · Performance'}
                  </div>
                </div>
              </div>

              {/* Deliverables + Brief Submission */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo'] flex items-center gap-2">
                      <ClipboardList className="w-4 h-4 text-[var(--accent)]" /> Deliverables & Timeline
                    </h3>
                    <span className="text-[11px] text-[var(--text-muted)]">{deliverables.length} items</span>
                  </div>
                  {deliverables.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">Your Hyperniche team will publish upcoming deliverables here.</p>
                  ) : (
                    <div className="space-y-3">
                      {deliverables.map((d) => (
                        <div key={d.id} className="p-3.5 rounded-xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">{d.deliverableType}</span>
                              <h4 className="text-xs font-bold text-[var(--text-primary)]">{d.title}</h4>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--badge-yellow-bg)] text-[var(--badge-yellow-text)]">
                              {d.status}
                            </span>
                          </div>
                          {d.summary && <p className="text-xs text-[var(--text-secondary)] mt-1">{d.summary}</p>}
                          <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                            <span>{d.ownerName || 'Hyperniche Team'}{d.dueDate ? ` · Due ${d.dueDate}` : ''}</span>
                            {d.status === 'IN_REVIEW' && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleReviewDeliverable(d.id, true)}
                                  className="px-2.5 py-1 rounded-lg bg-[var(--badge-green-bg)] text-[var(--badge-green-text)] font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleReviewDeliverable(d.id, false)}
                                  className="px-2.5 py-1 rounded-lg border border-[var(--border-primary)] text-[var(--text-primary)] font-bold cursor-pointer"
                                >
                                  Request changes
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] space-y-4">
                  <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo']">
                    Submit Brief or Content Request
                  </h3>
                  <form onSubmit={handleCreateBrief} className="space-y-3">
                    <input
                      value={briefTitle}
                      onChange={(e) => setBriefTitle(e.target.value)}
                      placeholder="Brief title (e.g. Festive Launch Reel Series)"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <select
                        value={briefCategory}
                        onChange={(e) => setBriefCategory(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                      >
                        {SERVICE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <select
                        value={briefPriority}
                        onChange={(e) => setBriefPriority(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                      >
                        <option value="LOW">Low priority</option>
                        <option value="NORMAL">Normal</option>
                        <option value="HIGH">High priority</option>
                        <option value="URGENT">Urgent</option>
                      </select>
                      <input
                        type="date"
                        value={briefTargetDate}
                        onChange={(e) => setBriefTargetDate(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={briefDescription}
                      onChange={(e) => setBriefDescription(e.target.value)}
                      placeholder="Share campaign objectives, deliverables, target audience, or reference links..."
                      required
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      Submit Brief
                    </button>
                  </form>

                  {briefs.length > 0 && (
                    <div className="pt-3 border-t border-[var(--border-primary)] space-y-2">
                      {briefs.slice(0, 5).map((b) => (
                        <div key={b.id} className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-semibold text-[var(--text-primary)]">{b.title}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--input-bg)] border border-[var(--border-primary)] text-[var(--text-secondary)] shrink-0">
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Account Manager Chat + Monthly Reports */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] flex flex-col">
                  <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo'] flex items-center gap-2 mb-3">
                    <MessageSquare className="w-4 h-4 text-[var(--accent)]" /> Account Manager Chat
                  </h3>
                  <div className="flex-1 max-h-64 overflow-y-auto space-y-2.5 mb-3 pr-1">
                    {messages.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">Start a conversation with your assigned account manager.</p>
                    ) : (
                      messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3 rounded-xl text-xs ${
                            m.senderRole === 'BRAND'
                              ? 'bg-[var(--accent-soft)] ml-6'
                              : 'bg-[var(--input-bg)] border border-[var(--border-primary)] mr-6'
                          }`}
                        >
                          <div className="font-bold text-[10px] text-[var(--text-muted)] mb-0.5">{m.senderName}</div>
                          <div className="text-[var(--text-primary)]">{m.body}</div>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleSendBrandMessage} className="flex gap-2">
                    <input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Write a message to your Hyperniche team..."
                      className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> Send
                    </button>
                  </form>
                </section>

                <section className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] space-y-3">
                  <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo'] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[var(--accent)]" /> Monthly Growth Reports
                  </h3>
                  {reports.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">Your first monthly growth report will appear here once published by your account manager.</p>
                  ) : (
                    <div className="space-y-3">
                      {reports.map((r) => (
                        <div key={r.id} className="p-3.5 rounded-xl bg-[var(--input-bg)] border border-[var(--border-primary)]">
                          <div className="font-bold text-xs text-[var(--text-primary)] mb-2">{r.periodLabel}</div>
                          <div className="grid grid-cols-4 gap-2 text-center">
                            <div><div className="text-sm font-black text-[var(--text-primary)]">{Number(r.totalReach).toLocaleString('en-IN')}</div><div className="text-[10px] text-[var(--text-muted)]">Reach</div></div>
                            <div><div className="text-sm font-black text-[var(--text-primary)]">{r.engagementRate}%</div><div className="text-[10px] text-[var(--text-muted)]">Eng.</div></div>
                            <div><div className="text-sm font-black text-[var(--text-primary)]">{r.leadsGenerated}</div><div className="text-[10px] text-[var(--text-muted)]">Leads</div></div>
                            <div><div className="text-sm font-black text-[var(--accent)]">{r.roas}x</div><div className="text-[10px] text-[var(--text-muted)]">ROAS</div></div>
                          </div>
                          {r.highlights && <p className="text-xs text-[var(--text-secondary)] mt-2">{r.highlights}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: HYPERNICHE AGENCY / ADMIN DASHBOARD */}
      {!loading && activeTab === 'agency' && isAdmin && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
              <div className="text-xs text-[var(--text-muted)] font-semibold mb-1 flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[var(--accent)]" /> Active Subscribers</div>
              <div className="text-2xl font-black text-[var(--text-primary)] font-['Archivo']">{adminOverview?.activeSubscribers ?? 0}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
              <div className="text-xs text-[var(--text-muted)] font-semibold mb-1 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-[var(--accent)]" /> Est. MRR</div>
              <div className="text-2xl font-black text-[var(--text-primary)] font-['Archivo']">{formatInr(adminOverview?.estimatedMrrInr ?? 0)}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
              <div className="text-xs text-[var(--text-muted)] font-semibold mb-1">Enterprise Inquiries</div>
              <div className="text-2xl font-black text-[var(--text-primary)] font-['Archivo']">{adminOverview?.pendingEnterprise ?? 0}</div>
            </div>
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)]">
              <div className="text-xs text-[var(--text-muted)] font-semibold mb-1">Open Briefs</div>
              <div className="text-2xl font-black text-[var(--text-primary)] font-['Archivo']">{adminOverview?.openBriefs ?? 0}</div>
            </div>
          </div>

          {/* Client Selector */}
          <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] space-y-4">
            <h2 className="text-base font-black text-[var(--text-primary)] font-['Archivo']">
              Subscribed Brands
            </h2>
            {!adminOverview?.subscriptions?.length ? (
              <p className="text-xs text-[var(--text-muted)]">No brands have subscribed to Managed Growth yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-primary)] text-[var(--text-muted)]">
                    <tr>
                      <th className="py-2 pr-4">Brand</th>
                      <th className="py-2 pr-4">Plan</th>
                      <th className="py-2 pr-4">Cycle</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Account Manager</th>
                      <th className="py-2">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)]">
                    {adminOverview.subscriptions.map((sub) => (
                      <tr key={sub.id} className={selectedSubId === sub.id ? 'bg-[var(--accent-soft)]/40' : ''}>
                        <td className="py-2.5 pr-4 font-bold text-[var(--text-primary)]">{sub.brandName}</td>
                        <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{sub.planCode}</td>
                        <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{sub.billingCycle}</td>
                        <td className="py-2.5 pr-4"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--badge-green-bg)] text-[var(--badge-green-text)]">{sub.status}</span></td>
                        <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{sub.accountManagerName || '—'}</td>
                        <td className="py-2.5">
                          <button
                            onClick={() => setSelectedSubId(sub.id)}
                            className="px-2.5 py-1 rounded-lg bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] font-bold cursor-pointer"
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {selectedSubId && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Assign Team + Create Deliverable */}
              <div className="space-y-6">
                <form onSubmit={handleAdminAssignTeam} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] space-y-3">
                  <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo']">Assign Account Manager & Team</h3>
                  <input value={amName} onChange={(e) => setAmName(e.target.value)} placeholder="Account Manager Name" className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  <input value={amEmail} onChange={(e) => setAmEmail(e.target.value)} placeholder="Account Manager Email" className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  <input value={amTeam} onChange={(e) => setAmTeam(e.target.value)} placeholder="Assigned Pod (e.g. Strategy · Creators · Paid Ads)" className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer">Save Assignment</button>
                </form>

                <form onSubmit={handleAdminCreateDeliverable} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] space-y-3">
                  <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo']">Add Deliverable / Task</h3>
                  <input value={newDelivTitle} onChange={(e) => setNewDelivTitle(e.target.value)} placeholder="Deliverable title" required className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  <div className="grid grid-cols-2 gap-2.5">
                    <select value={newDelivType} onChange={(e) => setNewDelivType(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]">
                      <option value="STRATEGY">Strategy</option>
                      <option value="CAMPAIGN">Campaign</option>
                      <option value="CONTENT">Content</option>
                      <option value="PAID_ADS">Paid Ads</option>
                      <option value="REPORT">Report</option>
                    </select>
                    <input type="date" value={newDelivDue} onChange={(e) => setNewDelivDue(e.target.value)} className="px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  </div>
                  <textarea rows={2} value={newDelivSummary} onChange={(e) => setNewDelivSummary(e.target.value)} placeholder="Scope / notes..." className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-xs font-bold cursor-pointer">Create Deliverable</button>
                </form>
              </div>

              {/* Publish Report + Admin Chat */}
              <div className="space-y-6">
                <form onSubmit={handleAdminCreateReport} className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] space-y-3">
                  <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo']">Publish Performance Report</h3>
                  <input value={repPeriod} onChange={(e) => setRepPeriod(e.target.value)} placeholder="Period (e.g. January 2027)" required className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <input type="number" value={repReach} onChange={(e) => setRepReach(e.target.value)} placeholder="Reach" className="px-2.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                    <input type="number" step="0.1" value={repEng} onChange={(e) => setRepEng(e.target.value)} placeholder="Eng %" className="px-2.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                    <input type="number" value={repLeads} onChange={(e) => setRepLeads(e.target.value)} placeholder="Leads" className="px-2.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                    <input type="number" step="0.1" value={repRoas} onChange={(e) => setRepRoas(e.target.value)} placeholder="ROAS" className="px-2.5 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  </div>
                  <textarea rows={2} value={repHighlights} onChange={(e) => setRepHighlights(e.target.value)} placeholder="Key wins and next month priorities..." className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer">Publish Report</button>
                </form>

                <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-primary)] flex flex-col">
                  <h3 className="text-sm font-black text-[var(--text-primary)] font-['Archivo'] mb-3">Client Thread</h3>
                  <div className="max-h-44 overflow-y-auto space-y-2 mb-3">
                    {adminMessages.map((m) => (
                      <div key={m.id} className={`p-2.5 rounded-xl text-xs ${m.senderRole === 'AGENCY' ? 'bg-[var(--accent-soft)] ml-6' : 'bg-[var(--input-bg)] border border-[var(--border-primary)] mr-6'}`}>
                        <div className="font-bold text-[10px] text-[var(--text-muted)]">{m.senderName}</div>
                        <div className="text-[var(--text-primary)]">{m.body}</div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleAdminSendReply} className="flex gap-2">
                    <input value={adminReply} onChange={(e) => setAdminReply(e.target.value)} placeholder="Reply to brand..." className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]" />
                    <button type="submit" className="px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer">Reply</button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Enterprise Custom Package Modal */}
      {enterpriseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--modal-overlay)] backdrop-blur-xs">
          <div className="bg-[var(--bg-card)] border border-[var(--border-primary)] rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-primary)]">
              <h3 className="text-base font-black text-[var(--text-primary)] font-['Archivo']">
                Request Custom Enterprise Package
              </h3>
              <button onClick={() => setEnterpriseOpen(false)} className="p-1 text-[var(--text-secondary)] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEnterpriseSubmit} className="mt-4 space-y-3">
              <p className="text-xs text-[var(--text-secondary)]">
                Tell us about your brands, target markets, monthly budget, and required services. Our growth leadership will propose a custom retainer.
              </p>
              <textarea
                rows={4}
                required
                value={enterpriseNotes}
                onChange={(e) => setEnterpriseNotes(e.target.value)}
                placeholder="Multi-brand launch across India, 40+ creators/month, on-ground shoots..."
                className="w-full px-3 py-2 rounded-xl border border-[var(--border-primary)] bg-[var(--input-bg)] text-xs text-[var(--text-primary)]"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEnterpriseOpen(false)} className="px-4 py-2 rounded-xl border border-[var(--border-primary)] text-xs font-bold text-[var(--text-secondary)] cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-bold cursor-pointer">
                  Submit Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
