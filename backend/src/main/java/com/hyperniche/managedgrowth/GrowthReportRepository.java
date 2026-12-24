package com.hyperniche.managedgrowth;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface GrowthReportRepository extends JpaRepository<GrowthReport, UUID> {
    List<GrowthReport> findByBrandIdOrderByCreatedAtDesc(UUID brandId);
    List<GrowthReport> findAllByOrderByCreatedAtDesc();
}
