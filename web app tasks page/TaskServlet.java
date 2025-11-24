import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;

@WebServlet("/tasks/*")
public class TaskServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;
    private Gson gson = new GsonBuilder().setPrettyPrinting().create();

    public TaskServlet() {
        super();
    }

    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        // Add CORS headers
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        try {
            String pathInfo = request.getPathInfo();
            
            if (pathInfo == null || pathInfo.equals("/")) {
                // Get all tasks
                List<Task> tasks = getAllTasks();
                out.print(gson.toJson(tasks));
            } else {
                // Get specific task by ID
                String[] pathParts = pathInfo.split("/");
                if (pathParts.length > 1) {
                    int taskId = Integer.parseInt(pathParts[1]);
                    Task task = getTaskById(taskId);
                    if (task != null) {
                        out.print(gson.toJson(task));
                    } else {
                        response.setStatus(HttpServletResponse.SC_NOT_FOUND);
                        out.print("{\"error\": \"Task not found\"}");
                    }
                }
            }
            out.flush();
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"error\": \"Server error: " + e.getMessage() + "\"}");
        }
    }

    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        // Add CORS headers
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        try {
            // Read JSON from request body
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = request.getReader().readLine()) != null) {
                sb.append(line);
            }
            
            Task task = gson.fromJson(sb.toString(), Task.class);
            int taskId = createTask(task);
            
            if (taskId > 0) {
                response.setStatus(HttpServletResponse.SC_CREATED);
                out.print("{\"message\": \"Task created successfully\", \"task_id\": " + taskId + "}");
            } else {
                response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                out.print("{\"error\": \"Failed to create task\"}");
            }
            out.flush();
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"error\": \"Server error: " + e.getMessage() + "\"}");
        }
    }

    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        // Add CORS headers
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo != null && pathInfo.length() > 1) {
                String[] pathParts = pathInfo.split("/");
                int taskId = Integer.parseInt(pathParts[1]);
                
                // Read JSON from request body
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = request.getReader().readLine()) != null) {
                    sb.append(line);
                }
                
                Task task = gson.fromJson(sb.toString(), Task.class);
                task.setId(taskId); // Set the ID from URL
                
                boolean success = updateTask(task);
                if (success) {
                    out.print("{\"message\": \"Task updated successfully\"}");
                } else {
                    response.setStatus(HttpServletResponse.SC_NOT_FOUND);
                    out.print("{\"error\": \"Task not found\"}");
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"error\": \"Task ID required\"}");
            }
            out.flush();
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"error\": \"Server error: " + e.getMessage() + "\"}");
        }
    }

    protected void doDelete(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        // Add CORS headers
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        try {
            String pathInfo = request.getPathInfo();
            if (pathInfo != null && pathInfo.length() > 1) {
                String[] pathParts = pathInfo.split("/");
                int taskId = Integer.parseInt(pathParts[1]);
                
                boolean success = deleteTask(taskId);
                if (success) {
                    out.print("{\"message\": \"Task deleted successfully\"}");
                } else {
                    response.setStatus(HttpServletResponse.SC_NOT_FOUND);
                    out.print("{\"error\": \"Task not found\"}");
                }
            } else {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"error\": \"Task ID required\"}");
            }
            out.flush();
        } catch (Exception e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"error\": \"Server error: " + e.getMessage() + "\"}");
        }
    }

    // Handle OPTIONS for CORS preflight
    protected void doOptions(HttpServletRequest request, HttpServletResponse response) throws ServletException, IOException {
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        response.setStatus(HttpServletResponse.SC_OK);
    }

    // Database operations
    private List<Task> getAllTasks() throws SQLException {
        List<Task> tasks = new ArrayList<>();
        String sql = "SELECT * FROM Tasks ORDER BY due_date ASC";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            
            while (rs.next()) {
                Task task = new Task();
                task.setId(rs.getInt("task_id"));
                task.setTitle(rs.getString("title"));
                
                // Handle date conversion safely
                java.sql.Date sqlDate = rs.getDate("due_date");
                if (sqlDate != null) {
                    task.setDueDate(sqlDate.toLocalDate().toString());
                } else {
                    task.setDueDate(null);
                }
                
                task.setStatus(rs.getString("status"));
                task.setCategory(rs.getString("category"));
                tasks.add(task);
            }
        }
        return tasks;
    }

    private Task getTaskById(int taskId) throws SQLException {
        String sql = "SELECT * FROM Tasks WHERE task_id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, taskId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    Task task = new Task();
                    task.setId(rs.getInt("task_id"));
                    task.setTitle(rs.getString("title"));
                    
                    // Handle date conversion safely
                    java.sql.Date sqlDate = rs.getDate("due_date");
                    if (sqlDate != null) {
                        task.setDueDate(sqlDate.toLocalDate().toString());
                    } else {
                        task.setDueDate(null);
                    }
                    
                    task.setStatus(rs.getString("status"));
                    task.setCategory(rs.getString("category"));
                    return task;
                }
            }
        }
        return null;
    }

    private int createTask(Task task) throws SQLException {
        String sql = "INSERT INTO Tasks (title, due_date, status, category) VALUES (?, ?, ?, ?)";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            stmt.setString(1, task.getTitle());
            
         // Handle date conversion - FIXED VERSION
            if (task.getDueDate() != null && !task.getDueDate().isEmpty()) {
                try {
                    // Parse the YYYY-MM-DD string directly to SQL Date
                    java.sql.Date sqlDate = java.sql.Date.valueOf(task.getDueDate());
                    stmt.setDate(2, sqlDate);
                    System.out.println("Setting due date: " + sqlDate); // Debug log
                } catch (Exception e) {
                    System.err.println("Invalid date format: " + task.getDueDate());
                    stmt.setNull(2, java.sql.Types.DATE);
                }
            } else {
                System.out.println("Due date is null or empty"); // Debug log
                stmt.setNull(2, java.sql.Types.DATE);
            }
            
            stmt.setString(3, task.getStatus() != null ? task.getStatus() : "pending");
            stmt.setString(4, task.getCategory());
            
            int affectedRows = stmt.executeUpdate();
            if (affectedRows > 0) {
                try (ResultSet generatedKeys = stmt.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        return generatedKeys.getInt(1);
                    }
                }
            }
        }
        return -1;
    }

    private boolean updateTask(Task task) throws SQLException {
        String sql = "UPDATE Tasks SET title = ?, due_date = ?, status = ?, category = ? WHERE task_id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setString(1, task.getTitle());
            
            // Handle date conversion
            if (task.getDueDate() != null && !task.getDueDate().isEmpty()) {
                stmt.setDate(2, java.sql.Date.valueOf(task.getDueDate()));
            } else {
                stmt.setNull(2, java.sql.Types.DATE);
            }
            
            stmt.setString(3, task.getStatus());
            stmt.setString(4, task.getCategory());
            stmt.setInt(5, task.getId());
            
            return stmt.executeUpdate() > 0;
        }
    }

    private boolean deleteTask(int taskId) throws SQLException {
        String sql = "DELETE FROM Tasks WHERE task_id = ?";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            
            stmt.setInt(1, taskId);
            return stmt.executeUpdate() > 0;
        }
    }
}
