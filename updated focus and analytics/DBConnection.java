import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {
    private static final String URL = "jdbc:mysql://localhost:3306/planora_db";
    private static final String USER = "root";
    // UPDATE THIS PASSWORD to match your MySQL Workbench password
    private static final String PASSWORD = "A2362005FF.."; 

    public static Connection getConnection() throws SQLException {
        try {
            // CRITICAL STEP: Load the driver class manually
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            e.printStackTrace();
            throw new SQLException("MySQL Driver not found! Ensure the JAR is in WEB-INF/lib.");
        }
        return DriverManager.getConnection(URL, USER, PASSWORD);
    }
}