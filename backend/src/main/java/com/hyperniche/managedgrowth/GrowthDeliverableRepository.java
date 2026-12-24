package com.hyperniche.managedgrowth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface GrowthDeliverableRepository extends JpaRepository<GrowthDeliverable, UUID> {
    List<GrowthDeliverable> findByBrandIdOrderByCreatedAtDesc(UUID brandId);
    List<GrowthDeliverable> findAllByOrderByCreatedAtDesc();
}
