package planora;

import java.sql.*;

public class FocusDAO {

    public static int getWeeklyFocusCount(int userId) {
        String sql =
            "SELECT COUNT(*) FROM focus_sessions WHERE user_id=? AND YEARWEEK(start_time)=YEARWEEK(CURDATE())";

        try (Connection c = DBConnection.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);

        } catch (Exception e) { e.printStackTrace(); }
        return 0;
    }
}
