package com.hyperniche.managedgrowth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface GrowthBriefRepository extends JpaRepository<GrowthBrief, UUID> {
    List<GrowthBrief> findByBrandIdOrderByCreatedAtDesc(UUID brandId);
    List<GrowthBrief> findAllByOrderByCreatedAtDesc();
}
