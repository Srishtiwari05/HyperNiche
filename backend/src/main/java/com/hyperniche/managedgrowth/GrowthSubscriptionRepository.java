package com.hyperniche.managedgrowth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface GrowthSubscriptionRepository extends JpaRepository<GrowthSubscription, UUID> {
    Optional<GrowthSubscription> findByBrandId(UUID brandId);
}
