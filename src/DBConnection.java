import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {

    public static void main(String[] args) {
        String url = "jdbc:mysql://localhost:3306/ott_platform";
        String user = "root";
        String password = "teena@462006@";

        try (Connection con =
                 DriverManager.getConnection(url, user, password)) {

            System.out.println("JDBC Connection Successful!");
            System.out.println("Database: " + con.getCatalog());

        } catch (SQLException e) {
            System.out.println("Connection failed!");
            System.out.println(e.getMessage());
        }
    }
}