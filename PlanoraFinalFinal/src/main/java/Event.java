
import java.time.LocalTime;
import java.time.LocalDate;
public class Event {
	
	private int event_id;
	private String title;
	private LocalDate event_date;
	private LocalTime start_time;
	private LocalTime end_time;
	private String category;
	
	//constructors
	
	public Event(int event_id, String title, LocalDate event_date, LocalTime start_time, LocalTime end_time, String category)
	{
		this.event_id = event_id;
		this.title = title;
		this.event_date = event_date;
		this.start_time = start_time;
		this.end_time = end_time;
		this.category = category;
		
	}
	
	//getters
	
	public int getId()
	{
		return event_id;
	}
	
	public String getTitle()
	{
		return title;
	}
	
	public LocalDate getDate()
	{
		return event_date;
	}
	
	public LocalTime getStartTime()
	{
		return start_time;
	}
	
	public LocalTime getEndTime()
	{
		return end_time;
	}
	
	public String getCategory()
	{
		return category;
	}
	
	//setters
	
	public void setTitle(String t)
	{
		title = t;
	}
	
	public void setDate(LocalDate dd)
	{
		event_date = dd;
	}
	
	public void setStartTime(LocalTime t)
	{
		start_time = t;
	}
	
	public void setEndTime(LocalTime t)
	{
		end_time = t;
	}
	
	public void setCategory(String c)
	{
		category = c;
	}
	
	public void setId(int id)
	{
		event_id = id;
	}
}


