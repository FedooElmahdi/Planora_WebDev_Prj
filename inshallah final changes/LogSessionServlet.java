package com.planora.servlets; // Matches your login servlets

import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import com.planora.utils.DBConnection; // Imports the immutable DB class

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@WebServlet("/logSession")
public class LogSessionServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        // 1. SECURITY CHECK: Get User ID from the Session (created by LoginServlet)
        HttpSession session = request.getSession(false); // false = don't create new if missing
        
        if (session == null || session.getAttribute("user_id") == null) {
            // User is not logged in
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED); // 401 Error
            response.getWriter().write("{\"status\":\"error\", \"message\":\"User not logged in.\"}");
            return;
        }

        // Retrieve the ID safely
        int userId = (int) session.getAttribute("user_id");

        // 2. Get parameters
        String sessionName = request.getParameter("name");
        String durationStr = request.getParameter("duration"); 
        String sessionType = request.getParameter("type");
        
        int durationSeconds = 0;
        try {
            durationSeconds = Integer.parseInt(durationStr);
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"status\":\"error\", \"message\":\"Invalid duration.\"}");
            return;
        }
        
        String startTime = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        String sql = "INSERT INTO focus_sessions (user_id, session_name, start_time, duration_seconds, session_type) VALUES (?, ?, ?, ?, ?)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId); // Use the secure session ID
            pstmt.setString(2, sessionName);
            pstmt.setString(3, startTime);
            pstmt.setInt(4, durationSeconds);
            pstmt.setString(5, sessionType);
            
            int rowsAffected = pstmt.executeUpdate();

            if (rowsAffected > 0) {
                response.getWriter().write("{\"status\":\"success\", \"message\":\"Session logged successfully.\"}");
            } else {
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                response.getWriter().write("{\"status\":\"error\", \"message\":\"Database insertion failed.\"}");
            }
            
        } catch (SQLException e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"status\":\"error\", \"message\":\"SQL error: " + e.getMessage() + "\"}");
        }
    }
}