import java.time.LocalDate;

public class Task {
    private int task_id; 
    private String title; 
    private String due_date;  // Changed to String to avoid Gson issues
    private String status; 
    private String category; 
    
    // Default constructor
    public Task() {}
    
    // Constructor with all fields
    public Task(int id, String t, String dd, String s, String c) {
        task_id = id; 
        title = t; 
        due_date = dd; 
        status = s; 
        category = c; 
    }
    
    // Getters
    public int getId() { return task_id; }
    public String getTitle() { return title; }
    public String getDueDate() { return due_date; }
    public String getStatus() { return status; }
    public String getCategory() { return category; }
    
    // Setters
    public void setId(int id) { this.task_id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setDueDate(String dueDate) { this.due_date = dueDate; }
    public void setStatus(String status) { this.status = status; }
    public void setCategory(String category) { this.category = category; }
}
