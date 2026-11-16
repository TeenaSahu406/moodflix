package com.moodflix.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups")
public class GroupController {

    private final JdbcTemplate jdbc;

    public GroupController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ─── GET /api/groups ──────────────────────────────────────────────────────
    @GetMapping
    public List<Map<String, Object>> getGroups() {
        return jdbc.queryForList("""
            SELECT g.*, u.username AS creator_name,
                   COUNT(DISTINCT gm.member_id) AS member_count
            FROM Groups_ g
            JOIN Users u ON g.created_by = u.user_id
            LEFT JOIN Group_Members gm ON g.group_id = gm.group_id
            GROUP BY g.group_id
            ORDER BY g.created_on DESC
        """);
    }

    // ─── POST /api/groups/create ──────────────────────────────────────────────
    @PostMapping("/create")
    public Map<String, Object> createGroup(@RequestBody Map<String, Object> body) {
        Object userId    = body.get("userId");
        String groupName = (String) body.get("groupName");

        KeyHolder key = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO Groups_ (group_name, created_by) VALUES (?, ?)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, groupName);
            ps.setObject(2, userId);
            return ps;
        }, key);

        long groupId = key.getKey().longValue();
        jdbc.update("INSERT INTO Group_Members (group_id, user_id) VALUES (?, ?)", groupId, userId);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("groupId", groupId);
        return result;
    }

    // ─── POST /api/groups/join ────────────────────────────────────────────────
    @PostMapping("/join")
    public Map<String, Object> joinGroup(@RequestBody Map<String, Object> body) {
        Object groupId = body.get("groupId");
        Object userId  = body.get("userId");
        jdbc.update(
            "INSERT IGNORE INTO Group_Members (group_id, user_id) VALUES (?, ?)",
            groupId, userId
        );
        return Map.of("success", true);
    }

    // ─── GET /api/groups/:groupId/members ─────────────────────────────────────
    @GetMapping("/{groupId}/members")
    public List<Map<String, Object>> getMembers(@PathVariable Long groupId) {
        return jdbc.queryForList("""
            SELECT u.username, gm.joined_on
            FROM Group_Members gm
            JOIN Users u ON gm.user_id = u.user_id
            WHERE gm.group_id = ?
        """, groupId);
    }
}
