package planora;

import javax.servlet.*;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

@WebServlet("/dashboard-data")
public class DashboardServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {

        // TEMPORARY — assume userId = 1 for testing
        int userId = 1;

        String name = UserDAO.getUserName(userId);
        int tasks = TaskDAO.getPendingTaskCount(userId);
        int events = EventDAO.getTodayEvents(userId);
        int weekly = FocusDAO.getWeeklyFocusCount(userId);
        int members = GroupDAO.getGroupMemberCount(1);

        String json = String.format(
            "{\"name\":\"%s\", \"tasks\":%d, \"events\":%d, \"weekly\":%d, \"members\":%d}",
            name, tasks, events, weekly, members
        );

        resp.setContentType("application/json");
        PrintWriter out = resp.getWriter();
        out.print(json);
    }
}
