
import java.time.LocalDate;
public class Task {
	
	private int task_id;
	private String title;
	private String status;
	private String category;
	private LocalDate due_date;
	
	//constructor
	public Task(int task_id, String title, String status, String category, LocalDate due_date)
	{
		this.task_id = task_id;
		this.title = title;
		this.status = status;
		this.category = category;
		this.due_date = due_date;
	}
	
	//getters
	
	public int getId()
	{
		return task_id;
	}
	
	public String getTitle()
	{
		return title;
	}
	
	public String getStatus()
	{
		return status;
	}
	
	public String getCategory()
	{
		return category;
	}
	
	public LocalDate getDueDate()
	{
		return due_date;
	}
	
	//setters
	
	public void setTitle(String t)
	{
		title = t;
	}
	
	public void setStatus(String s)
	{
		status = s;
	}
	
	public void setCategory(String c)
	{
		category = c;
	}
	
	public void setDueDate(LocalDate dd)
	{
		due_date = dd;
	}
	
	// Add this setter to your existing Task class
	public void setId(int id) {
	    this.task_id = id;
	}
}




