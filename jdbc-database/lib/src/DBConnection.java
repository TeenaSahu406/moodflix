
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {

    private static final String URL =
            "jdbc:mysql://localhost:3306/ott_platform";

    private static final String USER = "root";

    // Replace with your local MySQL password
    private static final String PASSWORD = "teena@462006@";

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PASSWORD);
    }

    public static void main(String[] args) {
        try (Connection con = getConnection()) {
            System.out.println("JDBC Connection Successful!");
            System.out.println("Database: " + con.getCatalog());
        } catch (SQLException e) {
            System.out.println("JDBC Connection Failed!");
            System.out.println(e.getMessage());
        }
    }
}
