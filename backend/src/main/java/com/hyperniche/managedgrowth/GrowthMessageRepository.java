package com.hyperniche.managedgrowth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface GrowthMessageRepository extends JpaRepository<GrowthMessage, UUID> {
    List<GrowthMessage> findBySubscriptionIdOrderByCreatedAtAsc(UUID subscriptionId);
}
