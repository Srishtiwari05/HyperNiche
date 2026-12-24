package com.hyperniche.managedgrowth;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "growth_reports")
public class GrowthReport {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "subscription_id", nullable = false)
    private UUID subscriptionId;

    @Column(name = "brand_id", nullable = false)
    private UUID brandId;

    @Column(name = "period_label", nullable = false)
    private String periodLabel; // e.g. "December 2026"

    @Column(name = "total_reach")
    private Long totalReach = 0L;

    @Column(name = "engagement_rate")
    private Double engagementRate = 0.0;

    @Column(name = "leads_generated")
    private Integer leadsGenerated = 0;

    @Column(name = "roas")
    private Double roas = 0.0;

    @Column(columnDefinition = "TEXT")
    private String highlights;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getSubscriptionId() { return subscriptionId; }
    public void setSubscriptionId(UUID subscriptionId) { this.subscriptionId = subscriptionId; }

    public UUID getBrandId() { return brandId; }
    public void setBrandId(UUID brandId) { this.brandId = brandId; }

    public String getPeriodLabel() { return periodLabel; }
    public void setPeriodLabel(String periodLabel) { this.periodLabel = periodLabel; }

    public Long getTotalReach() { return totalReach; }
    public void setTotalReach(Long totalReach) { this.totalReach = totalReach; }

    public Double getEngagementRate() { return engagementRate; }
    public void setEngagementRate(Double engagementRate) { this.engagementRate = engagementRate; }

    public Integer getLeadsGenerated() { return leadsGenerated; }
    public void setLeadsGenerated(Integer leadsGenerated) { this.leadsGenerated = leadsGenerated; }

    public Double getRoas() { return roas; }
    public void setRoas(Double roas) { this.roas = roas; }

    public String getHighlights() { return highlights; }
    public void setHighlights(String highlights) { this.highlights = highlights; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
