package planora;

import java.sql.*;

public class UserDAO {

    public static String getUserName(int userId) {
        String sql = "SELECT full_name FROM Users WHERE user_id=?";
        try (Connection c = DBConnection.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getString("full_name");

        } catch (Exception e) { e.printStackTrace(); }
        return "";
    }

    public static int getUserGroupId(int userId) {
        return 1; // we assign group 1 for dashboard for now
    }
}
