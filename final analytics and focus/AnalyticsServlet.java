import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.format.DateTimeFormatter;

import java.io.IOException;
import java.sql.*;
import java.util.*;
import java.time.*;
import java.time.temporal.ChronoUnit;

@WebServlet("/analyticsData")
public class AnalyticsServlet extends HttpServlet {
    
    // REMOVED: private static final int TEMP_USER_ID = 1; 

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // NEW: Get User ID from URL parameter
        String userIdStr = request.getParameter("userId");
        int userId = 0;
        
        try {
            if (userIdStr != null && !userIdStr.isEmpty()) {
                userId = Integer.parseInt(userIdStr);
            } else {
                // Default to 1 if missing (or return error depending on preference)
                userId = 1; 
            }
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"status\":\"error\", \"message\":\"Invalid User ID format\"}");
            return;
        }

        // Map to hold aggregated data for the last 7 days (Day of Week Index -> [Minutes, Sessions])
        // Indices: 0=Sunday, 1=Monday, ..., 6=Saturday
        Map<Integer, int[]> weeklyData = new HashMap<>();
        for (int i = 0; i < 7; i++) {
            weeklyData.put(i, new int[]{0, 0}); // [Total Minutes, Session Count]
        }
        
        // Calculate the date 7 days ago
        LocalDateTime oneWeekAgo = LocalDateTime.now().minus(7, ChronoUnit.DAYS);
        String sqlDateBoundary = oneWeekAgo.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        
        // SQL to fetch relevant data
        String sql = "SELECT start_time, duration_seconds FROM focus_sessions WHERE user_id = ? AND session_type = 'focus' AND start_time >= ?";
        
        int totalMinutes = 0;
        int totalSessions = 0;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId); // Use dynamic ID
            pstmt.setString(2, sqlDateBoundary);
            
            try (ResultSet rs = pstmt.executeQuery()) {
                while (rs.next()) {
                    Timestamp startTimestamp = rs.getTimestamp("start_time");
                    int durationSeconds = rs.getInt("duration_seconds");
                    
                    // Convert SQL Timestamp to Java DayOfWeek for grouping
                    ZonedDateTime zdt = startTimestamp.toInstant().atZone(ZoneId.systemDefault());
                    int dayIndex = zdt.getDayOfWeek().getValue() % 7; 
                    
                    int durationMinutes = durationSeconds / 60;
                    
                    // Aggregate data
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
            response.getWriter().write("{\"status\":\"error\", \"message\":\"Database error: " + e.getMessage() + "\"}");
            return;
        }

        // --- Format Data into JSON for Frontend ---
        
        List<Integer> minutesList = new ArrayList<>(7);
        List<Integer> sessionsList = new ArrayList<>(7);
        
        for(int i = 0; i < 7; i++) {
            int[] dayStats = weeklyData.get(i);
            minutesList.add(dayStats[0]);
            sessionsList.add(dayStats[1]);
        }
        
        // Manual JSON construction
        String jsonResponse = String.format(
            "{\"status\":\"success\"," +
            "\"userId\":%d," +  // Optional: Echo back the user ID
            "\"totalMinutes\":%d," +
            "\"totalSessions\":%d," +
            "\"minutes\":%s," +
            "\"sessions\":%s}",
            userId,
            totalMinutes,
            totalSessions,
            minutesList.toString(),
            sessionsList.toString()
        );
        
        response.getWriter().write(jsonResponse);
    }
}