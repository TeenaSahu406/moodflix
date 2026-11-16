package com.moodflix.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ContentController {

    private final JdbcTemplate jdbc;

    public ContentController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ─── GET /api/content ─────────────────────────────────────────────────────
    @GetMapping("/content")
    public List<Map<String, Object>> getContent() {
        return jdbc.queryForList("""
            SELECT c.*, g.genre_name, d.director_name,
                   ROUND(COALESCE(AVG(r.score), 0), 1) AS avg_rating,
                   COUNT(r.rating_id) AS review_count
            FROM Content c
            LEFT JOIN Genres g ON c.genre_id = g.genre_id
            LEFT JOIN Directors d ON c.director_id = d.director_id
            LEFT JOIN Ratings r ON c.content_id = r.content_id
            GROUP BY c.content_id
            ORDER BY avg_rating DESC
        """);
    }

    // ─── GET /api/genres ──────────────────────────────────────────────────────
    @GetMapping("/genres")
    public List<Map<String, Object>> getGenres() {
        return jdbc.queryForList("SELECT * FROM Genres ORDER BY genre_name");
    }
}
