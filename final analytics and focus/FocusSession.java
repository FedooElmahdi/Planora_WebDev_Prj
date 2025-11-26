public class FocusSession {
    private int sessionId;
    private int userId;
    private String sessionName;
    private String startTime; // Store as ISO String or similar for simplicity, or use java.util.Date
    private int durationSeconds;
    private String sessionType;

    public FocusSession(int sessionId, int userId, String sessionName, String startTime, int durationSeconds, String sessionType) {
        this.sessionId = sessionId;
        this.userId = userId;
        this.sessionName = sessionName;
        this.startTime = startTime;
        this.durationSeconds = durationSeconds;
        this.sessionType = sessionType;
    }

    // --- Getters and Setters (Only getters are strictly needed for retrieval, but use setters if updating) ---
    public int getSessionId() { return sessionId; }
    public int getUserId() { return userId; }
    public String getSessionName() { return sessionName; }
    public String getStartTime() { return startTime; }
    public int getDurationSeconds() { return durationSeconds; }
    public String getSessionType() { return sessionType; }
}