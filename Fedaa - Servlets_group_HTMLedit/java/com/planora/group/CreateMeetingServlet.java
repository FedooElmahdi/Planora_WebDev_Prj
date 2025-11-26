package com.planora.group;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import com.planora.utils.DBConnection;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.*;
import java.util.UUID;

@WebServlet("/group/create")
public class CreateMeetingServlet extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        String title      = request.getParameter("title");
        String startHourS = request.getParameter("start_hour");
        String endHourS   = request.getParameter("end_hour");
        String days       = request.getParameter("days"); // "Mon,Tue,Wed"

        if (title == null || startHourS == null || endHourS == null || days == null) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Missing parameters");
            return;
        }

        int startHour = Integer.parseInt(startHourS);
        int endHour   = Integer.parseInt(endHourS);

        // Generate a short code
        String code = UUID.randomUUID().toString().substring(0, 8);

        Integer createdBy = null;
        HttpSession session = request.getSession(false);
        if (session != null && session.getAttribute("user_id") != null) {
            createdBy = (Integer) session.getAttribute("user_id");
        }

        try (Connection conn = DBConnection.getConnection()) {
            String sql = "INSERT INTO group_meetings (code, title, created_by, start_hour, end_hour, days_mask) " +
                         "VALUES (?, ?, ?, ?, ?, ?)";

            PreparedStatement ps = conn.prepareStatement(sql);
            ps.setString(1, code);
            ps.setString(2, title);
            if (createdBy != null) ps.setInt(3, createdBy);
            else ps.setNull(3, Types.INTEGER);
            ps.setInt(4, startHour);
            ps.setInt(5, endHour);
            ps.setString(6, days);

            ps.executeUpdate();

            // Simple JSON response
            response.setContentType("application/json");
            PrintWriter out = response.getWriter();
            out.print("{\"code\":\"" + code + "\"}");
            out.flush();

        } catch (SQLException e) {
            e.printStackTrace();
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Database error");
        }
    }
}
