package com.hyperniche.managedgrowth;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "growth_subscriptions")
public class GrowthSubscription {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "brand_id", nullable = false, unique = true)
    private UUID brandId;

    @Column(name = "brand_name", nullable = false)
    private String brandName;

    @Column(name = "brand_email")
    private String brandEmail;

    @Column(name = "plan_code", nullable = false)
    private String planCode; // STARTER, GROWTH, SCALE, ENTERPRISE

    @Column(name = "billing_cycle", nullable = false)
    private String billingCycle; // MONTHLY, QUARTERLY

    @Column(name = "status", nullable = false)
    private String status; // ACTIVE, PENDING_ENTERPRISE, CANCELLED, EXPIRED

    @Column(name = "amount_inr", nullable = false)
    private Integer amountInr;

    @Column(name = "account_manager_name")
    private String accountManagerName;

    @Column(name = "account_manager_email")
    private String accountManagerEmail;

    @Column(name = "assigned_team")
    private String assignedTeam;

    @Column(name = "enterprise_notes", columnDefinition = "TEXT")
    private String enterpriseNotes;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt = Instant.now();

    @Column(name = "renews_at")
    private Instant renewsAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getBrandId() { return brandId; }
    public void setBrandId(UUID brandId) { this.brandId = brandId; }

    public String getBrandName() { return brandName; }
    public void setBrandName(String brandName) { this.brandName = brandName; }

    public String getBrandEmail() { return brandEmail; }
    public void setBrandEmail(String brandEmail) { this.brandEmail = brandEmail; }

    public String getPlanCode() { return planCode; }
    public void setPlanCode(String planCode) { this.planCode = planCode; }

    public String getBillingCycle() { return billingCycle; }
    public void setBillingCycle(String billingCycle) { this.billingCycle = billingCycle; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Integer getAmountInr() { return amountInr; }
    public void setAmountInr(Integer amountInr) { this.amountInr = amountInr; }

    public String getAccountManagerName() { return accountManagerName; }
    public void setAccountManagerName(String accountManagerName) { this.accountManagerName = accountManagerName; }

    public String getAccountManagerEmail() { return accountManagerEmail; }
    public void setAccountManagerEmail(String accountManagerEmail) { this.accountManagerEmail = accountManagerEmail; }

    public String getAssignedTeam() { return assignedTeam; }
    public void setAssignedTeam(String assignedTeam) { this.assignedTeam = assignedTeam; }

    public String getEnterpriseNotes() { return enterpriseNotes; }
    public void setEnterpriseNotes(String enterpriseNotes) { this.enterpriseNotes = enterpriseNotes; }

    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }

    public Instant getRenewsAt() { return renewsAt; }
    public void setRenewsAt(Instant renewsAt) { this.renewsAt = renewsAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
