package com.moodflix.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class WatchController {

    private final JdbcTemplate jdbc;

    public WatchController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ─── GET /api/history/:profileId ──────────────────────────────────────────
    @GetMapping("/history/{profileId}")
    public List<Map<String, Object>> getHistory(@PathVariable Long profileId) {
        return jdbc.queryForList("""
            SELECT wh.*, c.title, c.content_type, c.duration_mins, g.genre_name
            FROM Watch_History wh
            JOIN Content c ON wh.content_id = c.content_id
            LEFT JOIN Genres g ON c.genre_id = g.genre_id
            WHERE wh.profile_id = ?
            ORDER BY wh.watched_on DESC
            LIMIT 20
        """, profileId);
    }

    // ─── POST /api/watch ──────────────────────────────────────────────────────
    @PostMapping("/watch")
    public Map<String, Object> addWatch(@RequestBody Map<String, Object> body) {
        Object profileId = body.get("profileId");
        Object contentId = body.get("contentId");
        Object duration  = body.getOrDefault("duration", 0);
        jdbc.update(
            "INSERT INTO Watch_History (profile_id, content_id, watch_duration_mins) VALUES (?, ?, ?)",
            profileId, contentId, duration
        );
        return Map.of("success", true);
    }

    // ─── POST /api/rate ───────────────────────────────────────────────────────
    @PostMapping("/rate")
    public Map<String, Object> rate(@RequestBody Map<String, Object> body) {
        Object profileId = body.get("profileId");
        Object contentId = body.get("contentId");
        Object score     = body.get("score");
        String review    = (String) body.getOrDefault("review", "");
        jdbc.update(
            "INSERT IGNORE INTO Ratings (profile_id, content_id, score, review_text) VALUES (?, ?, ?, ?)",
            profileId, contentId, score, review
        );
        return Map.of("success", true);
    }
}
