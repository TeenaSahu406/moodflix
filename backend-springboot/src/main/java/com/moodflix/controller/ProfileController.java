package com.moodflix.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProfileController {

    private final JdbcTemplate jdbc;

    public ProfileController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ─── GET /api/profile/:profileId ──────────────────────────────────────────
    @GetMapping("/profile/{profileId}")
    public Map<String, Object> getProfile(@PathVariable Long profileId) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
            SELECT p.*, s.plan_name, s.price, s.max_screens,
                   COUNT(DISTINCT wh.history_id) AS total_watched,
                   COALESCE(SUM(wh.watch_duration_mins), 0) AS total_mins,
                   COALESCE(SUM(wh.completed), 0) AS completed_count
            FROM Profiles p
            LEFT JOIN Subscriptions s ON p.subscription_id = s.subscription_id
            LEFT JOIN Watch_History wh ON p.profile_id = wh.profile_id
            WHERE p.profile_id = ?
            GROUP BY p.profile_id
        """, profileId);
        return rows.isEmpty() ? Map.of() : rows.get(0);
    }
}
