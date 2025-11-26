package com.planora.servlets;

import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import com.planora.utils.DBConnection;

import java.time.format.DateTimeFormatter;
import java.io.IOException;
import java.sql.*;
import java.util.*;
import java.time.*;
import java.time.temporal.ChronoUnit;

@WebServlet("/analyticsData")
public class AnalyticsServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // 1. SECURITY CHECK
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("user_id") == null) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED); // 401 Error
            response.getWriter().write("{\"status\":\"error\", \"message\":\"User not logged in.\"}");
            return; 
        }
        int userId = (int) session.getAttribute("user_id");

        // 2. Analytics Logic
        Map<Integer, int[]> weeklyData = new HashMap<>();
        for (int i = 0; i < 7; i++) {
            weeklyData.put(i, new int[]{0, 0}); 
        }
        
        LocalDateTime oneWeekAgo = LocalDateTime.now().minus(7, ChronoUnit.DAYS);
        String sqlDateBoundary = oneWeekAgo.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        
        String sql = "SELECT start_time, duration_seconds FROM focus_sessions WHERE user_id = ? AND session_type = 'focus' AND start_time >= ?";
        
        int totalMinutes = 0;
        int totalSessions = 0;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId); // Secure Session ID
            pstmt.setString(2, sqlDateBoundary);
            
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    Timestamp startTimestamp = rs.getTimestamp("start_time");
                    int durationSeconds = rs.getInt("duration_seconds");
                    
                    ZonedDateTime zdt = startTimestamp.toInstant().atZone(ZoneId.systemDefault());
                    int dayIndex = zdt.getDayOfWeek().getValue() % 7; 
                    
                    int durationMinutes = durationSeconds / 60;
                    
                    int[] dayStats = weeklyData.get(dayIndex);
                    dayStats[0] += durationMinutes;
                    dayStats[1] += 1;
                    
                    totalMinutes += durationMinutes;
                    totalSessions += 1;
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"status\":\"error\", \"message\":\"Database error\"}");
            return;
        }

        List<Integer> minutesList = new ArrayList<>(7);
        List<Integer> sessionsList = new ArrayList<>(7);
        
        for(int i = 0; i < 7; i++) {
            int[] dayStats = weeklyData.get(i);
            minutesList.add(dayStats[0]);
            sessionsList.add(dayStats[1]);
        }
        
        // Return JSON
        String jsonResponse = String.format(
            "{\"status\":\"success\",\"userId\":%d,\"totalMinutes\":%d,\"totalSessions\":%d,\"minutes\":%s,\"sessions\":%s}",
            userId,
            totalMinutes,
            totalSessions,
            minutesList.toString(),
            sessionsList.toString()
        );
        
        response.getWriter().write(jsonResponse);
    }
}