package com.moodflix.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final JdbcTemplate jdbc;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(10);

    public AuthController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ─── POST /api/register ───────────────────────────────────────────────────
    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String email    = body.get("email");
        String password = body.get("password");

        if (username == null || email == null || password == null || username.isBlank() || email.isBlank() || password.isBlank()) {
            throw new ApiException(400, "All fields required");
        }

        String hash = encoder.encode(password);

        KeyHolder userKey = new GeneratedKeyHolder();
        try {
            jdbc.update(con -> {
                PreparedStatement ps = con.prepareStatement(
                    "INSERT INTO Users (username, email, password_hash, date_joined) VALUES (?, ?, ?, CURDATE())",
                    Statement.RETURN_GENERATED_KEYS
                );
                ps.setString(1, username);
                ps.setString(2, email);
                ps.setString(3, hash);
                return ps;
            }, userKey);
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().contains("Duplicate")) {
                throw new ApiException(400, "Username or email already exists");
            }
            throw new ApiException(500, e.getMessage());
        }

        long userId = userKey.getKey().longValue();

        // Create default profile
        KeyHolder profileKey = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO Profiles (user_id, subscription_id, profile_name, age_group, language_pref) VALUES (?, 1, ?, 'Adult', 'English')",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setLong(1, userId);
            ps.setString(2, username);
            return ps;
        }, profileKey);

        long profileId = profileKey.getKey().longValue();

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("userId", userId);
        result.put("profileId", profileId);
        result.put("username", username);
        return result;
    }

    // ─── POST /api/login ──────────────────────────────────────────────────────
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        String email    = body.get("email");
        String password = body.get("password");

        List<Map<String, Object>> users = jdbc.queryForList("SELECT * FROM Users WHERE email = ?", email);
        if (users.isEmpty()) throw new ApiException(401, "User not found");

        Map<String, Object> user = users.get(0);
        String hash = (String) user.getOrDefault("password_hash", "");

        boolean valid;
        if (hash.startsWith("$2")) {
            valid = encoder.matches(password, hash);
        } else {
            valid = true; // seed dump placeholder hashes
        }
        if (!valid) throw new ApiException(401, "Wrong password");

        List<Map<String, Object>> profiles = jdbc.queryForList(
            "SELECT p.*, s.plan_name FROM Profiles p " +
            "LEFT JOIN Subscriptions s ON p.subscription_id = s.subscription_id " +
            "WHERE p.user_id = ?",
            user.get("user_id")
        );

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("userId", user.get("user_id"));
        result.put("username", user.get("username"));
        result.put("profiles", profiles);
        return result;
    }
}
