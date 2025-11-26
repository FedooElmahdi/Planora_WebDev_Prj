package com.planora.group;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import com.planora.utils.DBConnection;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

@WebServlet("/group/get")
public class GetMeetingServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws IOException {

        String code = request.getParameter("code");
        if (code == null || code.isEmpty()) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Missing code");
            return;
        }

        try (Connection conn = DBConnection.getConnection()) {

            String sql = "SELECT meeting_id, title, start_hour, end_hour, days_mask " +
                         "FROM group_meetings WHERE code = ?";
            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, code);
            ResultSet rs = ps.executeQuery();

            if (!rs.next()) {
                response.sendError(HttpServletResponse.SC_NOT_FOUND, "Meeting not found");
                return;
            }

            int meetingId  = rs.getInt("meeting_id");
            String title   = rs.getString("title");
            int startHour  = rs.getInt("start_hour");
            int endHour    = rs.getInt("end_hour");
            String days    = rs.getString("days_mask");

            // Aggregate counts
            String slotSql = "SELECT day_label, hour, COUNT(*) AS cnt " +
                             "FROM group_availability " +
                             "WHERE meeting_id = ? " +
                             "GROUP BY day_label, hour";

            PreparedStatement psSlots = conn.prepareStatement(slotSql);
            psSlots.setInt(1, meetingId);
            ResultSet rsSlots = psSlots.executeQuery();

            StringBuilder slotsJson = new StringBuilder();
            slotsJson.append("[");

            boolean first = true;
            while (rsSlots.next()) {
                if (!first) slotsJson.append(",");
                first = false;
                String day = rsSlots.getString("day_label");
                int hour   = rsSlots.getInt("hour");
                int cnt    = rsSlots.getInt("cnt");
                slotsJson.append("{\"day\":\"")
                         .append(day)
                         .append("\",\"hour\":")
                         .append(hour)
                         .append(",\"count\":")
                         .append(cnt)
                         .append("}");
            }
            slotsJson.append("]");

            response.setContentType("application/json");
            PrintWriter out = response.getWriter();
            out.print("{");
            out.print("\"title\":\"" + title.replace("\"","\\\"") + "\",");
            out.print("\"start_hour\":" + startHour + ",");
            out.print("\"end_hour\":" + endHour + ",");
            out.print("\"days\":\"" + days + "\",");
            out.print("\"slots\":" + slotsJson.toString());
            out.print("}");
            out.flush();

        } catch (SQLException e) {
            e.printStackTrace();
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Database error");
        }
    }
}
