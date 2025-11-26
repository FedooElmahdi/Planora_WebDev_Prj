package com.planora.servlets;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import com.planora.utils.DBConnection;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

@WebServlet("/signup")
public class SignupServlet extends HttpServlet {
    private static final long serialVersionUID = 1L;

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        // 1. Get form fields (names MUST match sign.html)
        String fullName = request.getParameter("full_name");
        String email = request.getParameter("email");
        String password = request.getParameter("password");

        // Optional: you *could* also validate confirm_password here
        // String confirmPassword = request.getParameter("confirm_password");

        try (Connection conn = DBConnection.getConnection()) {

            if (conn == null) {
                System.out.println("❌ Servlet failed to get DB Connection.");
                response.sendRedirect(request.getContextPath() + "/HTML/sign.html?error=db_down");
                return;
            }

            // 2. SQL matches your actual table structure (NO role column)
            String sql = "INSERT INTO Users (full_name, email, password) VALUES (?, ?, ?)";

            PreparedStatement statement = conn.prepareStatement(sql);
            statement.setString(1, fullName);
            statement.setString(2, email);
            statement.setString(3, password);  // later: hash this, but one bug at a time

            int rowsInserted = statement.executeUpdate();

            if (rowsInserted > 0) {
                System.out.println("✅ SUCCESS: User " + email + " added to DB!");
                // Redirect to login page
                response.sendRedirect(request.getContextPath() + "/HTML/log.html");
            } else {
                // Just in case nothing inserted
                System.out.println("⚠️ No rows inserted for " + email);
                response.sendRedirect(request.getContextPath() + "/HTML/sign.html?error=insert_fail");
            }

        } catch (SQLException e) {
            e.printStackTrace();
            System.out.println("❌ SQL Error: " + e.getMessage());
            // likely duplicate email, but could be something else
            response.sendRedirect(request.getContextPath() + "/HTML/sign.html?error=sql");
        }
    }
}
