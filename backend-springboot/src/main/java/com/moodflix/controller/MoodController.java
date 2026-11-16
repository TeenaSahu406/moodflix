package com.moodflix.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class MoodController {

    private final JdbcTemplate jdbc;

    public MoodController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ─── GET /api/mood/questions ──────────────────────────────────────────────
    @GetMapping("/mood/questions")
    public List<Map<String, Object>> getQuestions() {
        List<Map<String, Object>> questions = jdbc.queryForList("SELECT * FROM Questions LIMIT 3");

        if (questions.isEmpty()) {
            return defaultQuestions();
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> q : questions) {
            List<Map<String, Object>> options = new ArrayList<>();
            try {
                List<Map<String, Object>> opts = jdbc.queryForList(
                    "SELECT * FROM Question_Options WHERE question_id = ? ORDER BY option_letter",
                    q.get("question_id")
                );
                for (Map<String, Object> o : opts) {
                    Map<String, Object> opt = new HashMap<>();
                    opt.put("letter", o.get("option_letter"));
                    opt.put("text",   o.get("option_text"));
                    opt.put("mood",   o.get("maps_to_mood"));
                    options.add(opt);
                }
            } catch (Exception e) {
                // Fallback to option_a/b/c/d columns
                options = List.of(
                    Map.of("letter", "A", "text", q.getOrDefault("option_a", ""), "mood", "Excited"),
                    Map.of("letter", "B", "text", q.getOrDefault("option_b", ""), "mood", "Calm"),
                    Map.of("letter", "C", "text", q.getOrDefault("option_c", ""), "mood", "Sad"),
                    Map.of("letter", "D", "text", q.getOrDefault("option_d", ""), "mood", "Happy")
                );
            }
            Map<String, Object> qMap = new HashMap<>();
            qMap.put("question_id",   q.get("question_id"));
            qMap.put("question_text", q.get("question_text"));
            qMap.put("options",       options);
            result.add(qMap);
        }
        return result;
    }

    // ─── POST /api/mood/recommend ─────────────────────────────────────────────
    @PostMapping("/mood/recommend")
    public Map<String, Object> recommend(@RequestBody Map<String, Object> body) {
        String moodName  = (String) body.get("moodName");
        Object profileId = body.get("profileId");

        List<Map<String, Object>> moods = jdbc.queryForList(
            "SELECT * FROM Moods WHERE mood_name = ? LIMIT 1", moodName
        );
        if (moods.isEmpty()) {
            return Map.of("mood", Map.of("mood_name", moodName), "content", List.of());
        }

        Map<String, Object> mood = moods.get(0);
        Object genreId  = mood.get("recommended_genre_id");
        Object moodId   = mood.get("mood_id");

        List<Map<String, Object>> content = jdbc.queryForList("""
            SELECT c.*, g.genre_name, d.director_name,
                   ROUND(COALESCE(AVG(r.score), 0), 1) AS avg_rating
            FROM Content c
            LEFT JOIN Genres g ON c.genre_id = g.genre_id
            LEFT JOIN Directors d ON c.director_id = d.director_id
            LEFT JOIN Ratings r ON c.content_id = r.content_id
            WHERE c.genre_id = ?
            GROUP BY c.content_id
            ORDER BY avg_rating DESC
        """, genreId);

        // Save top 3 recommendations
        if (profileId != null) {
            for (int i = 0; i < Math.min(3, content.size()); i++) {
                Object contentId = content.get(i).get("content_id");
                try {
                    jdbc.update("""
                        INSERT INTO Recommendations (profile_id, content_id, mood_id, recommendation_type)
                        VALUES (?, ?, ?, 'Mood-Based')
                        ON DUPLICATE KEY UPDATE generated_on = NOW()
                    """, profileId, contentId, moodId);
                } catch (Exception ignored) { }
            }
            // Save mood response
            try {
                jdbc.update("""
                    INSERT INTO Mood_Responses (profile_id, question_id, mood_id, answer_chosen)
                    VALUES (?, 1, ?, ?)
                """, profileId, moodId, moodName);
            } catch (Exception ignored) { }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("mood",    mood);
        result.put("content", content);
        return result;
    }

    // ─── GET /api/recommendations/:profileId ──────────────────────────────────
    @GetMapping("/recommendations/{profileId}")
    public List<Map<String, Object>> getRecommendations(@PathVariable Long profileId) {
        return jdbc.queryForList("""
            SELECT c.*, g.genre_name, m.mood_name, rec.recommendation_type, rec.generated_on,
                   ROUND(COALESCE(AVG(r.score), 0), 1) AS avg_rating
            FROM Recommendations rec
            JOIN Content c ON rec.content_id = c.content_id
            LEFT JOIN Genres g ON c.genre_id = g.genre_id
            LEFT JOIN Moods m ON rec.mood_id = m.mood_id
            LEFT JOIN Ratings r ON c.content_id = r.content_id
            WHERE rec.profile_id = ?
            GROUP BY rec.recommendation_id
            ORDER BY rec.generated_on DESC
            LIMIT 10
        """, profileId);
    }

    // ─── Default questions fallback ───────────────────────────────────────────
    private List<Map<String, Object>> defaultQuestions() {
        return List.of(
            Map.of("question_id", 1, "question_text", "How is your energy level right now?",
                "options", List.of(
                    Map.of("letter","A","text","Very High – Pumped!","mood","Excited"),
                    Map.of("letter","B","text","Medium – Relaxed","mood","Calm"),
                    Map.of("letter","C","text","Low – Tired","mood","Sad"),
                    Map.of("letter","D","text","Exhausted – Need Rest","mood","Sad")
                )
            ),
            Map.of("question_id", 2, "question_text", "What kind of story appeals to you right now?",
                "options", List.of(
                    Map.of("letter","A","text","Fast-paced Action","mood","Excited"),
                    Map.of("letter","B","text","Emotional Drama","mood","Sad"),
                    Map.of("letter","C","text","Funny Comedy","mood","Happy"),
                    Map.of("letter","D","text","Chilling Thriller","mood","Excited")
                )
            ),
            Map.of("question_id", 3, "question_text", "What setting do you prefer?",
                "options", List.of(
                    Map.of("letter","A","text","Fantasy / Sci-Fi World","mood","Excited"),
                    Map.of("letter","B","text","Real-life Situation","mood","Calm"),
                    Map.of("letter","C","text","Historical Era","mood","Calm"),
                    Map.of("letter","D","text","Crime & Mystery","mood","Excited")
                )
            )
        );
    }
}
