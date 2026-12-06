package com.hyperniche.instagram;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class InstagramSharingTest {
    @Test
    void hidesAllMetricsWhenCreatorHasNotOptedIn() {
        Map<String, Object> metrics = Map.of(
                "follower_count", 800,
                "reach", 1200,
                "follower_demographics_age", Map.of("total_value", 4),
                "private_unknown_metric", 99);

        assertEquals(Map.of(), InstagramIntegrationService.sharedMetrics(metrics, false, false, false));
    }

    @Test
    void exposesOnlyMetricGroupsTheCreatorSelected() {
        Map<String, Object> metrics = Map.of(
                "follower_count", 800,
                "reach", 1200,
                "follower_demographics_age", Map.of("total_value", 4),
                "private_unknown_metric", 99);

        assertEquals(Map.of("follower_count", 800, "reach", 1200),
                InstagramIntegrationService.sharedMetrics(metrics, true, true, false));
        assertEquals(Map.of("follower_demographics_age", Map.of("total_value", 4)),
                InstagramIntegrationService.sharedMetrics(metrics, false, false, true));
    }

    @Test
    void treatsMissingMetricPayloadAsUnavailable() {
        assertEquals(Map.of(), InstagramIntegrationService.sharedMetrics(null, true, true, true));
    }

    @Test
    void calculatesEngagementFromAverageRecentPostInteractionsPerFollower() {
        assertEquals(8.0, InstagramIntegrationService.calculateEngagementRate(160, 2, 1000), 0.001);
        assertNull(InstagramIntegrationService.calculateEngagementRate(160, 2, 0));
    }
}
