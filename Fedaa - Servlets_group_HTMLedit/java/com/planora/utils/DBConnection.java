package com.planora.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {
    
    // 1. Database Configuration
    private static final String URL = "jdbc:mysql://localhost:3306/planora_db";
    private static final String USER = "root"; 
    
    // ⚠️ TODO: TYPE YOUR REAL MYSQL PASSWORD HERE ⚠️
    private static final String PASSWORD = "2002@Fedoofall25"; 

    // 2. The Method to Get a Connection
    public static Connection getConnection() {
        Connection conn = null;
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            conn = DriverManager.getConnection(URL, USER, PASSWORD);
        } catch (ClassNotFoundException e) {
            System.out.println("❌ Error: MySQL JDBC Driver not found! (Check WEB-INF/lib)");
            e.printStackTrace();
        } catch (SQLException e) {
            System.out.println("❌ Error: Connection to database failed! (Check URL/User/Password)");
            e.printStackTrace();
        }
        return conn;
    }

    // --- 👇 NEW TEST METHOD 👇 ---
    // Right-click this file -> Run As -> Java Application
    public static void main(String[] args) {
        System.out.println("--- Testing DB Connection ---");
        Connection c = getConnection();
        if (c != null) {
            System.out.println("✅ SUCCESS! You are connected to 'planora_db'.");
            try { c.close(); } catch(SQLException e) {}
        } else {
            System.out.println("❌ FAILURE! Could not connect.");
        }
    }
}