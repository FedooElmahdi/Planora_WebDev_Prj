package planora;

import java.sql.*;

public class EventDAO {

    public static int getTodayEvents(int userId) {
        String sql = "SELECT COUNT(*) FROM PersonalEvents WHERE user_id=? AND event_date = CURDATE()";
        try (Connection c = DBConnection.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);

        } catch (Exception e) { e.printStackTrace(); }
        return 0;
    }
}
