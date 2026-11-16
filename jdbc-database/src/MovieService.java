
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class MovieService {

    public static void showMovies() {
        String sql = """
            SELECT content_id, title, content_type, genre_id
            FROM Content
            ORDER BY title
            """;

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {

            System.out.println("\n===== MOODFLIX MOVIES =====");

            while (rs.next()) {
                System.out.println(
                    rs.getInt("content_id") + " | " +
                    rs.getString("title") + " | " +
                    rs.getString("content_type") + " | Genre ID: " +
                    rs.getInt("genre_id")
                );
            }

        } catch (SQLException e) {
            System.out.println("Could not fetch movies: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        showMovies();
    }
}
