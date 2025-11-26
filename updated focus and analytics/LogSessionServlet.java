import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@WebServlet("/logSession")
public class LogSessionServlet extends HttpServlet {
    
    // Fixed User ID for simplicity (since you don't have login logic)
    private static final int TEMP_USER_ID = 1; 

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // 1. Get parameters from the request
        String sessionName = request.getParameter("name");
        String durationStr = request.getParameter("duration"); // Duration in seconds (e.g., 1500)
        String sessionType = request.getParameter("type"); // e.g., 'focus' or 'break'
        
        int durationSeconds = 0;
        try {
            durationSeconds = Integer.parseInt(durationStr);
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"status\":\"error\", \"message\":\"Invalid duration format.\"}");
            return;
        }
        
        // 2. Format the start time for MySQL
        String startTime = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));

        // 3. Prepare and Execute SQL INSERT
        String sql = "INSERT INTO focus_sessions (user_id, session_name, start_time, duration_seconds, session_type) VALUES (?, ?, ?, ?, ?)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, TEMP_USER_ID);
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