package com.hyperniche.managedgrowth;

import com.hyperniche.users.User;
import com.hyperniche.users.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ManagedGrowthService {

    public record PlanInfo(
            String code,
            String name,
            String tagline,
            int monthlyPriceInr,
            int quarterlyPriceInr,
            boolean popular,
            List<String> deliverables
    ) {}

    private static final Map<String, PlanInfo> PLANS = new LinkedHashMap<>();

    static {
        PLANS.put("STARTER", new PlanInfo(
                "STARTER",
                "Starter Growth",
                "Foundational creator campaigns and content strategy for emerging brands.",
                24999,
                67499,
                false,
                List.of(
                        "Brand positioning & monthly strategy call",
                        "5 curated creator collaborations / month",
                        "8 social media content assets & calendar",
                        "Monthly performance & growth report",
                        "Email & dashboard support"
                )
        ));
        PLANS.put("GROWTH", new PlanInfo(
                "GROWTH",
                "Growth Engine",
                "End-to-end influencer, social, and paid growth managed by our agency team.",
                49999,
                134999,
                true,
                List.of(
                        "Dedicated account manager",
                        "12 creator collaborations / month (end-to-end outreach)",
                        "16 social content assets + publishing",
                        "Meta & Google paid ads management",
                        "Community management & bi-weekly analytics"
                )
        ));
        PLANS.put("SCALE", new PlanInfo(
                "SCALE",
                "Scale Authority",
                "Full-stack growth pod for high-velocity D2C and consumer brands.",
                94999,
                256499,
                false,
                List.of(
                        "Senior strategist + creative & media pod",
                        "25+ creator collaborations & seeding / month",
                        "30+ short-form & static assets + production coordination",
                        "Multi-channel paid ads & funnel optimization",
                        "Weekly growth reviews & executive reporting"
                )
        ));
        PLANS.put("ENTERPRISE", new PlanInfo(
                "ENTERPRISE",
                "Enterprise Custom",
                "Tailored agency retainers for multi-market launches and large brand portfolios.",
                0,
                0,
                false,
                List.of(
                        "Custom SLA & multi-brand workspace",
                        "Unlimited creator roster & talent management",
                        "Dedicated on-ground production shoots",
                        "Custom BI dashboards & attribution",
                        "Priority Slack & executive partner access"
                )
        ));
    }

    private final GrowthSubscriptionRepository subscriptionRepo;
    private final GrowthBriefRepository briefRepo;
    private final GrowthDeliverableRepository deliverableRepo;
    private final GrowthMessageRepository messageRepo;
    private final GrowthReportRepository reportRepo;
    private final UserRepository userRepo;

    public ManagedGrowthService(
            GrowthSubscriptionRepository subscriptionRepo,
            GrowthBriefRepository briefRepo,
            GrowthDeliverableRepository deliverableRepo,
            GrowthMessageRepository messageRepo,
            GrowthReportRepository reportRepo,
            UserRepository userRepo
    ) {
        this.subscriptionRepo = subscriptionRepo;
        this.briefRepo = briefRepo;
        this.deliverableRepo = deliverableRepo;
        this.messageRepo = messageRepo;
        this.reportRepo = reportRepo;
        this.userRepo = userRepo;
    }

    public List<PlanInfo> listPlans() {
        return new ArrayList<>(PLANS.values());
    }

    @Transactional(readOnly = true)
    public Optional<GrowthSubscription> getMySubscription(UUID brandId) {
        return subscriptionRepo.findByBrandId(brandId);
    }

    // shortcut: activates/updates subscription directly without payment gateway capture; wire Razorpay subscription webhook before live billing.
    @Transactional
    public GrowthSubscription subscribeOrChangePlan(UUID brandId, String planCode, String billingCycle, String enterpriseNotes) {
        String code = (planCode == null ? "" : planCode.trim().toUpperCase());
        PlanInfo plan = PLANS.get(code);
        if (plan == null) {
            throw new IllegalArgumentException("Unknown Managed Growth plan: " + planCode);
        }

        String cycle = "QUARTERLY".equalsIgnoreCase(billingCycle) ? "QUARTERLY" : "MONTHLY";
        boolean isEnterprise = "ENTERPRISE".equals(code);
        int amount = isEnterprise ? 0 : ("QUARTERLY".equals(cycle) ? plan.quarterlyPriceInr() : plan.monthlyPriceInr());

        User user = userRepo.findById(brandId).orElse(null);
        String brandName = user != null && user.getDisplayName() != null && !user.getDisplayName().isBlank()
                ? user.getDisplayName()
                : "Brand Partner";
        String brandEmail = user != null ? user.getEmail() : "";

        GrowthSubscription sub = subscriptionRepo.findByBrandId(brandId).orElseGet(GrowthSubscription::new);
        boolean isNew = sub.getId() == null;

        sub.setBrandId(brandId);
        sub.setBrandName(brandName);
        sub.setBrandEmail(brandEmail);
        sub.setPlanCode(code);
        sub.setBillingCycle(cycle);
        sub.setAmountInr(amount);
        sub.setStatus(isEnterprise ? "PENDING_ENTERPRISE" : "ACTIVE");
        sub.setEnterpriseNotes(enterpriseNotes);
        sub.setStartedAt(Instant.now());
        sub.setRenewsAt(isEnterprise ? null : Instant.now().plus("QUARTERLY".equals(cycle) ? 90 : 30, ChronoUnit.DAYS));

        if (sub.getAccountManagerName() == null || sub.getAccountManagerName().isBlank()) {
            sub.setAccountManagerName("Aarav Mehta");
            sub.setAccountManagerEmail("growth@hyperniche.in");
            sub.setAssignedTeam("Strategy · Creator Ops · Performance");
        }

        GrowthSubscription saved = subscriptionRepo.save(sub);

        if (isNew && !isEnterprise) {
            GrowthDeliverable welcome = new GrowthDeliverable();
            welcome.setSubscriptionId(saved.getId());
            welcome.setBrandId(brandId);
            welcome.setTitle("Onboarding & 90-Day Growth Roadmap");
            welcome.setDeliverableType("STRATEGY");
            welcome.setSummary("Brand audit, audience positioning, and initial creator shortlist prepared by your Hyperniche team.");
            welcome.setOwnerName(saved.getAccountManagerName());
            welcome.setDueDate(Instant.now().plus(7, ChronoUnit.DAYS).toString().substring(0, 10));
            welcome.setStatus("IN_PROGRESS");
            deliverableRepo.save(welcome);

            GrowthMessage greeting = new GrowthMessage();
            greeting.setSubscriptionId(saved.getId());
            greeting.setSenderId(brandId);
            greeting.setSenderName(saved.getAccountManagerName() + " (Hyperniche)");
            greeting.setSenderRole("AGENCY");
            greeting.setBody("Welcome to Hyperniche Managed Growth! Your " + plan.name() + " plan is active. Share your goals or submit your first brief to kick off onboarding.");
            messageRepo.save(greeting);
        }

        return saved;
    }

    @Transactional
    public GrowthSubscription cancelSubscription(UUID brandId) {
        GrowthSubscription sub = requireSubscription(brandId);
        sub.setStatus("CANCELLED");
        return subscriptionRepo.save(sub);
    }

    @Transactional(readOnly = true)
    public List<GrowthBrief> getMyBriefs(UUID brandId) {
        return briefRepo.findByBrandIdOrderByCreatedAtDesc(brandId);
    }

    @Transactional
    public GrowthBrief createBrief(UUID brandId, String title, String serviceCategory, String description, String priority, String targetDate) {
        GrowthSubscription sub = requireSubscription(brandId);
        GrowthBrief brief = new GrowthBrief();
        brief.setSubscriptionId(sub.getId());
        brief.setBrandId(brandId);
        brief.setTitle(requireText(title, "Brief title is required"));
        brief.setServiceCategory(serviceCategory == null || serviceCategory.isBlank() ? "Creator Campaign" : serviceCategory.trim());
        brief.setDescription(requireText(description, "Brief description is required"));
        brief.setPriority(priority == null || priority.isBlank() ? "NORMAL" : priority.trim().toUpperCase());
        brief.setTargetDate(targetDate);
        brief.setStatus("SUBMITTED");
        return briefRepo.save(brief);
    }

    @Transactional(readOnly = true)
    public List<GrowthDeliverable> getMyDeliverables(UUID brandId) {
        return deliverableRepo.findByBrandIdOrderByCreatedAtDesc(brandId);
    }

    @Transactional
    public GrowthDeliverable approveOrReviewDeliverable(UUID brandId, UUID deliverableId, boolean approved, String note) {
        GrowthDeliverable d = deliverableRepo.findById(deliverableId)
                .orElseThrow(() -> new IllegalArgumentException("Deliverable not found"));
        if (!d.getBrandId().equals(brandId)) {
            throw new SecurityException("You do not have access to this deliverable");
        }
        d.setStatus(approved ? "APPROVED" : "IN_PROGRESS");
        d.setClientNote(note);
        return deliverableRepo.save(d);
    }

    @Transactional(readOnly = true)
    public List<GrowthMessage> getMyMessages(UUID brandId) {
        return subscriptionRepo.findByBrandId(brandId)
                .map(sub -> messageRepo.findBySubscriptionIdOrderByCreatedAtAsc(sub.getId()))
                .orElseGet(List::of);
    }

    @Transactional
    public GrowthMessage postBrandMessage(UUID brandId, String senderName, String body) {
        GrowthSubscription sub = requireSubscription(brandId);
        GrowthMessage msg = new GrowthMessage();
        msg.setSubscriptionId(sub.getId());
        msg.setSenderId(brandId);
        msg.setSenderName(senderName == null || senderName.isBlank() ? sub.getBrandName() : senderName);
        msg.setSenderRole("BRAND");
        msg.setBody(requireText(body, "Message cannot be empty"));
        return messageRepo.save(msg);
    }

    @Transactional(readOnly = true)
    public List<GrowthReport> getMyReports(UUID brandId) {
        return reportRepo.findByBrandIdOrderByCreatedAtDesc(brandId);
    }

    // --- Agency / Admin operations ---

    @Transactional(readOnly = true)
    public Map<String, Object> getAdminOverview() {
        List<GrowthSubscription> subs = subscriptionRepo.findAll();
        List<GrowthBrief> briefs = briefRepo.findAllByOrderByCreatedAtDesc();
        List<GrowthDeliverable> deliverables = deliverableRepo.findAllByOrderByCreatedAtDesc();
        List<GrowthReport> reports = reportRepo.findAllByOrderByCreatedAtDesc();

        long activeSubscribers = subs.stream().filter(s -> "ACTIVE".equals(s.getStatus())).count();
        long pendingEnterprise = subs.stream().filter(s -> "PENDING_ENTERPRISE".equals(s.getStatus())).count();
        int estimatedMrr = subs.stream()
                .filter(s -> "ACTIVE".equals(s.getStatus()))
                .mapToInt(s -> "QUARTERLY".equals(s.getBillingCycle()) ? s.getAmountInr() / 3 : s.getAmountInr())
                .sum();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("activeSubscribers", activeSubscribers);
        res.put("pendingEnterprise", pendingEnterprise);
        res.put("estimatedMrrInr", estimatedMrr);
        res.put("openBriefs", briefs.stream().filter(b -> !"COMPLETED".equals(b.getStatus())).count());
        res.put("subscriptions", subs);
        res.put("briefs", briefs);
        res.put("deliverables", deliverables);
        res.put("reports", reports);
        return res;
    }

    @Transactional
    public GrowthSubscription adminUpdateSubscription(UUID subscriptionId, String status, String accountManagerName, String accountManagerEmail, String assignedTeam) {
        GrowthSubscription sub = subscriptionRepo.findById(subscriptionId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));
        if (status != null && !status.isBlank()) sub.setStatus(status.trim().toUpperCase());
        if (accountManagerName != null) sub.setAccountManagerName(accountManagerName.trim());
        if (accountManagerEmail != null) sub.setAccountManagerEmail(accountManagerEmail.trim());
        if (assignedTeam != null) sub.setAssignedTeam(assignedTeam.trim());
        return subscriptionRepo.save(sub);
    }

    @Transactional
    public GrowthBrief adminUpdateBriefStatus(UUID briefId, String status) {
        GrowthBrief brief = briefRepo.findById(briefId)
                .orElseThrow(() -> new IllegalArgumentException("Brief not found"));
        brief.setStatus(requireText(status, "Status is required").toUpperCase());
        return briefRepo.save(brief);
    }

    @Transactional
    public GrowthDeliverable adminCreateDeliverable(UUID subscriptionId, String title, String deliverableType, String summary, String ownerName, String dueDate) {
        GrowthSubscription sub = subscriptionRepo.findById(subscriptionId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));
        GrowthDeliverable d = new GrowthDeliverable();
        d.setSubscriptionId(sub.getId());
        d.setBrandId(sub.getBrandId());
        d.setTitle(requireText(title, "Title is required"));
        d.setDeliverableType(deliverableType == null || deliverableType.isBlank() ? "CONTENT" : deliverableType.trim().toUpperCase());
        d.setSummary(summary);
        d.setOwnerName(ownerName == null || ownerName.isBlank() ? sub.getAccountManagerName() : ownerName.trim());
        d.setDueDate(dueDate);
        d.setStatus("PLANNED");
        return deliverableRepo.save(d);
    }

    @Transactional
    public GrowthDeliverable adminUpdateDeliverableStatus(UUID deliverableId, String status) {
        GrowthDeliverable d = deliverableRepo.findById(deliverableId)
                .orElseThrow(() -> new IllegalArgumentException("Deliverable not found"));
        d.setStatus(requireText(status, "Status is required").toUpperCase());
        return deliverableRepo.save(d);
    }

    @Transactional
    public GrowthReport adminCreateReport(UUID subscriptionId, String periodLabel, Long totalReach, Double engagementRate, Integer leadsGenerated, Double roas, String highlights) {
        GrowthSubscription sub = subscriptionRepo.findById(subscriptionId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));
        GrowthReport r = new GrowthReport();
        r.setSubscriptionId(sub.getId());
        r.setBrandId(sub.getBrandId());
        r.setPeriodLabel(requireText(periodLabel, "Period label is required"));
        r.setTotalReach(totalReach == null ? 0L : totalReach);
        r.setEngagementRate(engagementRate == null ? 0.0 : engagementRate);
        r.setLeadsGenerated(leadsGenerated == null ? 0 : leadsGenerated);
        r.setRoas(roas == null ? 0.0 : roas);
        r.setHighlights(highlights);
        return reportRepo.save(r);
    }

    @Transactional(readOnly = true)
    public List<GrowthMessage> adminGetMessages(UUID subscriptionId) {
        return messageRepo.findBySubscriptionIdOrderByCreatedAtAsc(subscriptionId);
    }

    @Transactional
    public GrowthMessage adminPostMessage(UUID subscriptionId, UUID senderId, String senderName, String body) {
        GrowthSubscription sub = subscriptionRepo.findById(subscriptionId)
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));
        GrowthMessage msg = new GrowthMessage();
        msg.setSubscriptionId(sub.getId());
        msg.setSenderId(senderId);
        msg.setSenderName(senderName == null || senderName.isBlank() ? "Hyperniche Growth Team" : senderName);
        msg.setSenderRole("AGENCY");
        msg.setBody(requireText(body, "Message cannot be empty"));
        return messageRepo.save(msg);
    }

    private GrowthSubscription requireSubscription(UUID brandId) {
        return subscriptionRepo.findByBrandId(brandId)
                .orElseThrow(() -> new IllegalStateException("Please subscribe to a Managed Growth plan first."));
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) throw new IllegalArgumentException(message);
        return value.trim();
    }
}
