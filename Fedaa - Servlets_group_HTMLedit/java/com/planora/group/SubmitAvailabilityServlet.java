package com.planora.group;

import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import com.planora.utils.DBConnection;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

@WebServlet("/group/availability")
public class SubmitAvailabilityServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws IOException {

        request.setCharacterEncoding("UTF-8");
        response.setCharacterEncoding("UTF-8");

        String code            = request.getParameter("code");
        String participantName = request.getParameter("name");
        String slotsRaw        = request.getParameter("slots"); // e.g. "Mon-8,Mon-9,Tue-10"

        // Basic validation (Java 8 safe, no isBlank)
        if (isEmpty(code) || isEmpty(participantName) || isEmpty(slotsRaw)) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Missing parameters");
            return;
        }

        Connection conn = null;

        try {
            conn = DBConnection.getConnection();
            if (conn == null) {
                response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "DB connection failed");
                return;
            }

            conn.setAutoCommit(false);

            // 1) Find meeting_id from code
            int meetingId;
            String meetSql = "SELECT meeting_id FROM group_meetings WHERE code = ?";
            try (PreparedStatement psMeet = conn.prepareStatement(meetSql)) {
                psMeet.setString(1, code);
                try (ResultSet rsMeet = psMeet.executeQuery()) {
                    if (!rsMeet.next()) {
                        conn.rollback();
                        response.sendError(HttpServletResponse.SC_NOT_FOUND, "Meeting not found");
                        return;
                    }
                    meetingId = rsMeet.getInt("meeting_id");
                }
            }

            // 2) Insert participant
            int participantId;
            String partSql = "INSERT INTO group_participants (meeting_id, name) VALUES (?, ?)";
            try (PreparedStatement psPart = conn.prepareStatement(partSql, Statement.RETURN_GENERATED_KEYS)) {
                psPart.setInt(1, meetingId);
                psPart.setString(2, participantName);
                psPart.executeUpdate();

                try (ResultSet genKeys = psPart.getGeneratedKeys()) {
                    if (!genKeys.next()) {
                        conn.rollback();
                        response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Participant insert failed");
                        return;
                    }
                    participantId = genKeys.getInt(1);
                }
            }

            // 3) Insert availability rows
            String availSql = "INSERT INTO group_availability (meeting_id, participant_id, day_label, hour) " +
                              "VALUES (?, ?, ?, ?)";
            try (PreparedStatement psAvail = conn.prepareStatement(availSql)) {

                String[] entries = slotsRaw.split(",");
                for (String entry : entries) {
                    if (entry == null) continue;
                    String trimmed = entry.trim();
                    if (trimmed.isEmpty()) continue;

                    String[] parts = trimmed.split("-");
                    if (parts.length != 2) continue;

                    String day = parts[0].trim();
                    String hourStr = parts[1].trim();

                    if (day.isEmpty() || hourStr.isEmpty()) continue;

                    int hour;
                    try {
                        hour = Integer.parseInt(hourStr);
                    } catch (NumberFormatException nfe) {
                        // Skip anything malformed
                        continue;
                    }

                    psAvail.setInt(1, meetingId);
                    psAvail.setInt(2, participantId);
                    psAvail.setString(3, day);
                    psAvail.setInt(4, hour);
                    psAvail.addBatch();
                }

                psAvail.executeBatch();
            }

            conn.commit();

            response.setContentType("application/json");
            response.getWriter().write("{\"status\":\"ok\"}");

        } catch (SQLException e) {	
            e.printStackTrace();
            if (conn != null) {
                try {
                    conn.rollback();
                } catch (SQLException ignore) {
                }
            }
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Database error");
        } finally {
            if (conn != null) {
                try {
                    conn.setAutoCommit(true);
                    conn.close();
                } catch (SQLException ignore) {
                }
            }
        }
    }

    // Helper for Java 8 (no String::isBlank)
    private boolean isEmpty(String s) {
        return s == null || s.trim().isEmpty();
    }
}
