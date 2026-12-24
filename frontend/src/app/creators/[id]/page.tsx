"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { RequireAuth } from "@/components/RequireAuth";
import { PageLoading } from "@/components/ui/PageLoading";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

type Creator = {
  creatorId: string;
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  niche?: string;
  instagramUsername?: string;
  instagramConnected?: boolean;
  lastSyncedAt?: string;
  instagramName?: string;
  profilePictureUrl?: string;
  instagramBio?: string;
  followersCount?: number;
  mediaCount?: number;
  averageReelViews?: number;
  engagementRate?: number;
  insights?: Record<string, unknown> | null;
  media?: Array<{ mediaId: string; mediaType?: string; thumbnailUrl?: string; permalink?: string; publishedAt?: string; metrics?: Record<string, unknown> }>;
  discoverable?: boolean;
  shareFollowers?: boolean;
  shareAccountMetrics?: boolean;
  shareAudienceDemographics?: boolean;
  shareContentPerformance?: boolean;
  instagramHandle?: string;
  rateReelInr?: number;
};

type Campaign = { id: string; title: string; category?: string; budgetInr?: number; platform?: string };

function CreatorProfileContent() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const preview = searchParams.get("preview") === "1";
  const [creator, setCreator] = useState<Creator | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewerRole, setViewerRole] = useState("");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [showInvite, setShowInvite] = useState(false);
  const [campaignId, setCampaignId] = useState("");
  const [rate, setRate] = useState("");
  const [brief, setBrief] = useState("");
  const [sending, setSending] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [inviteSent, setInviteSent] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const profile = await api.getCreator(id);
        if (!active) return;
        const base: Creator = {
          creatorId: profile.userId,
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
          bio: profile.bio,
          niche: profile.niche,
          followersCount: profile.followersCount,
          engagementRate: profile.engagementRate,
          instagramHandle: profile.instagramHandle,
          rateReelInr: profile.rateReelInr,
        };
        const me = await api.getMe();
        if (!active) return;
        setViewerRole(String(me.role || "").toUpperCase());

        if (preview) {
          if (me.id !== id || String(me.role).toUpperCase() !== "CREATOR") throw new Error("Only the creator can preview this private profile.");
          const account = await api.getInstagramAccount();
          if (account.connected) {
            Object.assign(base, {
              instagramUsername: account.username,
              instagramName: account.name,
              profilePictureUrl: account.profile_picture_url,
              instagramBio: account.biography,
              followersCount: account.share_followers ? account.followers_count : undefined,
              mediaCount: account.share_content_performance ? account.media_count : undefined,
              discoverable: account.discoverable,
              shareFollowers: account.share_followers,
              shareAccountMetrics: account.share_account_metrics,
              shareAudienceDemographics: account.share_audience_demographics,
              shareContentPerformance: account.share_content_performance,
            });
            if (account.share_followers || account.share_account_metrics || account.share_audience_demographics || account.share_content_performance) {
              const analytics = await api.getInstagramAnalytics();
              const metrics = analytics.latest?.metrics || {};
              base.insights = Object.fromEntries(Object.entries(metrics).filter(([key]) =>
                (account.share_followers && ["follower_count", "follows_and_unfollows"].includes(key))
                || (account.share_account_metrics && ["reach", "views", "accounts_engaged", "total_interactions", "calculated_engagement_rate", "profile_views", "website_clicks", "profile_links_taps"].includes(key))
                || (account.share_audience_demographics && key.includes("_demographics"))));
              if (account.share_content_performance) {
                const media: NonNullable<Creator["media"]> = analytics.media || [];
                base.media = media;
                const reelViews = media.filter((item) => ["REEL", "REELS"].includes((item.mediaType || "").toUpperCase()))
                  .map((item) => item.metrics?.views).filter((value): value is number => typeof value === "number");
                if (reelViews.length) base.averageReelViews = reelViews.reduce((sum, value) => sum + value, 0) / reelViews.length;
              }
            }
          }
        } else {
          try {
            const instagram = await api.getPublicInstagramCreator(id);
            Object.assign(base, instagram);
          } catch {
            // The Hyperniche creator profile remains available when Instagram is private or unconnected.
          }
        }
        if (active) setCreator(base);
      } catch (err: any) {
        if (active) setError(err.message || "This creator profile is unavailable.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [id, preview]);

  async function openInvite() {
    setInviteError("");
    try {
      const ownCampaigns = await api.getMyCampaigns();
      setCampaigns(ownCampaigns || []);
      setCampaignId(ownCampaigns?.[0]?.id || "");
      setShowInvite(true);
    } catch (err: any) {
      setInviteError(err.message || "Could not load your campaigns.");
    }
  }

  async function sendInvite(event: FormEvent) {
    event.preventDefault();
    if (!creator) return;
    const amount = Number(rate);
    if (!Number.isFinite(amount) || amount <= 0 || !brief.trim()) {
      setInviteError("Enter a valid offer and collaboration brief.");
      return;
    }
    setSending(true);
    setInviteError("");
    try {
      await api.sendMessage({
        recipientId: creator.creatorId,
        campaignId: campaignId || null,
        messageText: `[Collab Invitation: ₹${amount.toLocaleString("en-IN")}] ${brief.trim()}`,
      });
      setShowInvite(false);
      setInviteSent(true);
    } catch (err: any) {
      setInviteError(err.message || "Invitation could not be sent.");
    } finally {
      setSending(false);
    }
  }

  if (loading) return <PageLoading label="Loading creator profile" />;
  if (error || !creator) return <div role="alert" className="rounded-xl border border-zinc-800 p-8 text-center text-sm text-zinc-400">{error || "Creator not found."}</div>;

  const instagramUsername = creator.instagramUsername || creator.instagramHandle?.replace(/^@/, "");
  const metrics = creator.insights || {};

  return <main className="mx-auto max-w-4xl px-4 py-10 motion-fade-up">
    <Link href="/creators" className="text-sm text-indigo-400 hover:text-indigo-300">← Creator discovery</Link>
    {preview && <p className={`mt-4 rounded-xl border p-3 text-sm ${creator.discoverable ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "border-amber-500/30 bg-amber-500/10 text-amber-200"}`}>
      {creator.discoverable ? "Preview: your profile is visible in creator discovery." : "Private preview: brands cannot find this profile until you enable discovery in Profile settings."}
    </p>}
    <section className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {(creator.profilePictureUrl || creator.avatarUrl) && <img src={creator.profilePictureUrl || creator.avatarUrl} alt="" className="h-20 w-20 rounded-full object-cover" />}
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold text-white">{creator.displayName || creator.instagramName || (instagramUsername ? `@${instagramUsername}` : "Creator")}</h1>
          {instagramUsername ? <a href={`https://instagram.com/${encodeURIComponent(instagramUsername)}`} target="_blank" rel="noreferrer" className="text-sm text-indigo-400 hover:text-indigo-300">@{instagramUsername} ↗</a> : <p className="text-sm text-zinc-400">{creator.niche || "Hyperniche creator"}</p>}
          {creator.instagramConnected && <p className="mt-1 text-xs text-emerald-400">Connected via Instagram API{creator.lastSyncedAt ? ` · synced ${new Date(creator.lastSyncedAt).toLocaleDateString()}` : ""}</p>}
          <p className="mt-2 text-sm text-zinc-400">{creator.instagramBio || creator.bio || "Creator profile"}</p>
        </div>
        {viewerRole === "BRAND" && <Button onClick={() => void openInvite()} className="shrink-0">Invite to campaign</Button>}
      </div>
      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <article className="rounded-xl border border-zinc-800 p-4"><p className="text-xs text-zinc-500">Followers</p><p className="mt-1 text-xl font-bold text-white">{creator.followersCount == null ? "Not shared" : Number(creator.followersCount).toLocaleString("en-IN")}</p></article>
        {creator.mediaCount != null && <article className="rounded-xl border border-zinc-800 p-4"><p className="text-xs text-zinc-500">Posts and Reels</p><p className="mt-1 text-xl font-bold text-white">{Number(creator.mediaCount).toLocaleString("en-IN")}</p></article>}
        {creator.averageReelViews != null && <article className="rounded-xl border border-zinc-800 p-4"><p className="text-xs text-zinc-500">Average views · recent Reels</p><p className="mt-1 text-xl font-bold text-white">{Number(creator.averageReelViews).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</p></article>}
        {typeof creator.engagementRate === "number" && creator.engagementRate > 0 && <article className="rounded-xl border border-zinc-800 p-4"><p className="text-xs text-zinc-500">Creator-listed rate</p><p className="mt-1 text-xl font-bold text-white">{creator.engagementRate}%</p></article>}
      </div>
      {Object.keys(metrics).length > 0 && <section className="mt-6 border-t border-zinc-800 pt-5">
        <h2 className="font-bold text-white">Shared Instagram insights</h2>
        <p className="mt-1 text-xs text-zinc-500">API-synced metrics the creator chose to share.</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Object.entries(metrics).filter(([, value]) => typeof value === "number").map(([key, value]) => <div key={key} className="rounded-xl border border-zinc-800 p-4"><dt className="text-xs capitalize text-zinc-500">{key === "total_interactions" ? "Instagram interactions · 24 hours" : key.replaceAll("_", " ")}</dt><dd className="mt-1 font-semibold text-white">{key === "calculated_engagement_rate" ? `${Number(value)}%` : Number(value).toLocaleString("en-IN")}</dd></div>)}
        </dl>
        {Object.entries(metrics).filter(([key, value]) => key.includes("_demographics") && typeof value === "object" && value !== null).map(([key, value]) => <div key={key} className="mt-4"><h3 className="text-sm font-semibold capitalize text-zinc-300">{key.replaceAll("_", " ")}</h3><pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-zinc-400">{JSON.stringify(value, null, 2)}</pre></div>)}
      </section>}
      {creator.shareContentPerformance && Boolean(creator.media?.length) && <section className="mt-6 border-t border-zinc-800 pt-5"><h2 className="font-bold text-white">Shared post and Reel performance</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{creator.media!.map((item) => <article key={item.mediaId} className="overflow-hidden rounded-xl border border-zinc-800">{item.thumbnailUrl && <img src={item.thumbnailUrl} alt="Shared Instagram media" loading="lazy" className="aspect-video w-full object-cover bg-zinc-900" />}<div className="p-3"><p className="text-xs uppercase text-zinc-500">{item.mediaType || "Post"}{item.publishedAt ? ` · ${new Date(item.publishedAt).toLocaleDateString()}` : ""}</p><div className="mt-2 flex flex-wrap gap-3 text-xs text-zinc-300">{Object.entries(item.metrics || {}).filter(([, value]) => typeof value === "number").map(([key, value]) => <span key={key}>{key.replaceAll("_", " ")}: {Number(value).toLocaleString("en-IN")}</span>)}</div>{item.permalink && <a href={item.permalink} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-indigo-400">View on Instagram ↗</a>}</div></article>)}</div></section>}
    </section>
    {inviteError && !showInvite && <p role="alert" className="mt-4 text-sm text-red-300">{inviteError}</p>}
    {inviteSent && <p role="status" className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">Invitation sent. <Link href="/messages" className="font-semibold underline">Open Messages</Link></p>}
    {showInvite && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="invite-title" className="w-full max-w-lg space-y-4 rounded-2xl border border-zinc-700 bg-zinc-950 p-6">
        <div className="flex items-start justify-between gap-4"><div><h2 id="invite-title" className="text-lg font-bold text-white">Invite {creator.displayName || "creator"}</h2><p className="text-xs text-zinc-400">Choose one of your campaigns and include a clear offer.</p></div><button type="button" onClick={() => setShowInvite(false)} className="text-zinc-400 hover:text-white" aria-label="Close">✕</button></div>
        <form onSubmit={sendInvite} className="space-y-4">
          <label className="block text-sm text-zinc-300">Campaign
            <select value={campaignId} onChange={(event) => setCampaignId(event.target.value)} className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white"><option value="">Direct collaboration</option>{campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.title} {campaign.budgetInr ? `(₹${Number(campaign.budgetInr).toLocaleString("en-IN")})` : ""}</option>)}</select>
          </label>
          <label className="block text-sm text-zinc-300">Proposed compensation (₹ INR)
            <input required type="number" min="1" step="1" value={rate} onChange={(event) => setRate(event.target.value)} className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white" />
          </label>
          <label className="block text-sm text-zinc-300">Brief and deliverables
            <textarea required rows={4} value={brief} onChange={(event) => setBrief(event.target.value)} className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white" placeholder="Describe the deliverables, timeline, and product." />
          </label>
          {inviteError && <p role="alert" className="text-sm text-red-300">{inviteError}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setShowInvite(false)}>Cancel</Button><Button type="submit" disabled={sending}>{sending ? "Sending…" : "Send invitation"}</Button></div>
        </form>
      </section>
    </div>}
  </main>;
}

export default function CreatorProfilePage() {
  return <RequireAuth><CreatorProfileContent /></RequireAuth>;
}
