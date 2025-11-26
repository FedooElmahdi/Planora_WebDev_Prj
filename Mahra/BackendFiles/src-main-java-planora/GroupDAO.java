package planora;

import java.sql.*;

public class GroupDAO {

    public static int getGroupMemberCount(int groupId) {
        String sql = """
            SELECT COUNT(*) FROM Users
            WHERE user_id IN (
                SELECT user_id FROM Meetings WHERE group_id=?
            );
        """;

        try (Connection c = DBConnection.getConnection();
             PreparedStatement ps = c.prepareStatement(sql)) {

            ps.setInt(1, groupId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt(1);

        } catch (Exception e) { e.printStackTrace(); }
        return 0;
    }
}
