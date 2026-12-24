package com.hyperniche.managedgrowth;

import com.hyperniche.common.ApiResponse;
import com.hyperniche.common.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/managed-growth")
@Tag(name = "Managed Growth", description = "Subscription-based agency services for brands and Hyperniche internal ops")
public class ManagedGrowthController {

    private final ManagedGrowthService service;

    public ManagedGrowthController(ManagedGrowthService service) {
        this.service = service;
    }

    @GetMapping("/plans")
    @Operation(summary = "List Managed Growth subscription plans")
    public ResponseEntity<ApiResponse<List<ManagedGrowthService.PlanInfo>>> getPlans() {
        return ResponseEntity.ok(ApiResponse.success(service.listPlans()));
    }

    @GetMapping("/me/subscription")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<GrowthSubscription>> getMySubscription(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(service.getMySubscription(principal.getId()).orElse(null)));
    }

    @PostMapping("/subscriptions")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<GrowthSubscription>> subscribe(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody SubscribeRequest request
    ) {
        GrowthSubscription saved = service.subscribeOrChangePlan(
                principal.getId(),
                request.planCode(),
                request.billingCycle(),
                request.enterpriseNotes()
        );
        return ResponseEntity.ok(ApiResponse.success("Managed Growth plan updated", saved));
    }

    @PostMapping("/me/subscription/cancel")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<GrowthSubscription>> cancel(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success("Subscription cancelled", service.cancelSubscription(principal.getId())));
    }

    @GetMapping("/me/briefs")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<List<GrowthBrief>>> myBriefs(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(service.getMyBriefs(principal.getId())));
    }

    @PostMapping("/me/briefs")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<GrowthBrief>> createBrief(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody BriefRequest request
    ) {
        GrowthBrief saved = service.createBrief(
                principal.getId(),
                request.title(),
                request.serviceCategory(),
                request.description(),
                request.priority(),
                request.targetDate()
        );
        return ResponseEntity.ok(ApiResponse.success("Brief submitted", saved));
    }

    @GetMapping("/me/deliverables")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<List<GrowthDeliverable>>> myDeliverables(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(service.getMyDeliverables(principal.getId())));
    }

    @PatchMapping("/me/deliverables/{id}/review")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<GrowthDeliverable>> reviewDeliverable(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody ReviewDeliverableRequest request
    ) {
        GrowthDeliverable updated = service.approveOrReviewDeliverable(
                principal.getId(), id, Boolean.TRUE.equals(request.approved()), request.note()
        );
        return ResponseEntity.ok(ApiResponse.success("Deliverable updated", updated));
    }

    @GetMapping("/me/messages")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<List<GrowthMessage>>> myMessages(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(service.getMyMessages(principal.getId())));
    }

    @PostMapping("/me/messages")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<GrowthMessage>> postMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody MessageRequest request
    ) {
        GrowthMessage saved = service.postBrandMessage(principal.getId(), principal.getEmail(), request.body());
        return ResponseEntity.ok(ApiResponse.success("Message sent", saved));
    }

    @GetMapping("/me/reports")
    @PreAuthorize("hasAnyRole('BRAND','ADMIN')")
    public ResponseEntity<ApiResponse<List<GrowthReport>>> myReports(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(service.getMyReports(principal.getId())));
    }

    // --- Agency / Admin Endpoints ---

    @GetMapping("/admin/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> adminOverview() {
        return ResponseEntity.ok(ApiResponse.success(service.getAdminOverview()));
    }

    @PatchMapping("/admin/subscriptions/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GrowthSubscription>> adminUpdateSubscription(
            @PathVariable UUID id,
            @RequestBody AdminSubscriptionUpdate request
    ) {
        GrowthSubscription updated = service.adminUpdateSubscription(
                id, request.status(), request.accountManagerName(), request.accountManagerEmail(), request.assignedTeam()
        );
        return ResponseEntity.ok(ApiResponse.success("Subscription updated", updated));
    }

    @PatchMapping("/admin/briefs/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GrowthBrief>> adminUpdateBrief(
            @PathVariable UUID id,
            @RequestBody StatusUpdate request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Brief status updated", service.adminUpdateBriefStatus(id, request.status())));
    }

    @PostMapping("/admin/deliverables")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GrowthDeliverable>> adminCreateDeliverable(@RequestBody AdminDeliverableRequest request) {
        GrowthDeliverable saved = service.adminCreateDeliverable(
                request.subscriptionId(),
                request.title(),
                request.deliverableType(),
                request.summary(),
                request.ownerName(),
                request.dueDate()
        );
        return ResponseEntity.ok(ApiResponse.success("Deliverable created", saved));
    }

    @PatchMapping("/admin/deliverables/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GrowthDeliverable>> adminUpdateDeliverable(
            @PathVariable UUID id,
            @RequestBody StatusUpdate request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Deliverable status updated", service.adminUpdateDeliverableStatus(id, request.status())));
    }

    @PostMapping("/admin/reports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GrowthReport>> adminCreateReport(@RequestBody AdminReportRequest request) {
        GrowthReport saved = service.adminCreateReport(
                request.subscriptionId(),
                request.periodLabel(),
                request.totalReach(),
                request.engagementRate(),
                request.leadsGenerated(),
                request.roas(),
                request.highlights()
        );
        return ResponseEntity.ok(ApiResponse.success("Report published", saved));
    }

    @GetMapping("/admin/subscriptions/{id}/messages")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<GrowthMessage>>> adminGetMessages(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(service.adminGetMessages(id)));
    }

    @PostMapping("/admin/subscriptions/{id}/messages")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GrowthMessage>> adminPostMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody MessageRequest request
    ) {
        GrowthMessage saved = service.adminPostMessage(id, principal.getId(), "Hyperniche Growth Team", request.body());
        return ResponseEntity.ok(ApiResponse.success("Reply sent", saved));
    }

    public record SubscribeRequest(String planCode, String billingCycle, String enterpriseNotes) {}
    public record BriefRequest(String title, String serviceCategory, String description, String priority, String targetDate) {}
    public record ReviewDeliverableRequest(Boolean approved, String note) {}
    public record MessageRequest(String body) {}
    public record StatusUpdate(String status) {}
    public record AdminSubscriptionUpdate(String status, String accountManagerName, String accountManagerEmail, String assignedTeam) {}
    public record AdminDeliverableRequest(UUID subscriptionId, String title, String deliverableType, String summary, String ownerName, String dueDate) {}
    public record AdminReportRequest(UUID subscriptionId, String periodLabel, Long totalReach, Double engagementRate, Integer leadsGenerated, Double roas, String highlights) {}
}
