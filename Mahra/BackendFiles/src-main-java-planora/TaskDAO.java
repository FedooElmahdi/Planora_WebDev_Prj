package planora;

import java.sql.*;

public class TaskDAO {

    public static int getPendingTaskCount(int userId) {
        String sql = "SELECT COUNT(*) FROM Tasks WHERE user_id=? AND status='pending'";
        try (Connection c = DBConnection.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);

        } catch (Exception e) { e.printStackTrace(); }
        return 0;
    }
}
