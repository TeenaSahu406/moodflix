from pathlib import Path

src = Path(r"C:\Users\yuvas\Downloads\moodflix (2)\moodflix\ott_platform_fixed_final.sql")
dst = Path(r"C:\Users\yuvas\Downloads\moodflix (2)\moodflix\backend\ott_platform_import.sql")
text = src.read_text(encoding="utf-8", errors="replace")
needle = "INSERT INTO `group_members` VALUES"
start = text.find(needle)
end = text.find("UNLOCK TABLES;", start)
if start < 0 or end < 0:
    raise SystemExit(f"markers not found start={start} end={end}")
insert = (
    "INSERT INTO `group_members` VALUES "
    "(1,1,1,'2024-03-01 10:00:00'),"
    "(2,1,2,'2024-03-02 11:00:00'),"
    "(3,1,3,'2024-03-03 12:00:00'),"
    "(4,1,8,'2024-03-04 13:00:00'),"
    "(5,2,2,'2024-03-15 11:00:00'),"
    "(6,2,4,'2024-03-16 12:00:00'),"
    "(7,2,6,'2024-03-17 13:00:00'),"
    "(8,3,5,'2024-04-01 09:00:00'),"
    "(10,3,9,'2024-04-03 11:00:00'),"
    "(11,4,4,'2024-04-10 12:00:00'),"
    "(12,4,10,'2024-04-11 13:00:00'),"
    "(13,5,3,'2026-03-18 06:42:55'),"
    "(14,6,3,'2026-04-13 14:16:38'),"
    "(15,7,3,'2026-04-13 14:19:26'),"
    "(16,8,4,'2026-04-21 14:48:11');\n"
)
text = text[:start] + insert + text[end:]
dst.write_text(text, encoding="utf-8")
print("wrote", dst, "bytes", dst.stat().st_size)
print(text[start : start + 220])
