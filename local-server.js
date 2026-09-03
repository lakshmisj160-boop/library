/**
 * ATHENS LIBRARY MANAGEMENT SUITE (LMS) - LOCAL DATABASE BACKEND
 * 
 * This file is prepared specifically for you to run locally on your PC!
 * It connects to your XAMPP MySQL server and exposes full API endpoints
 * for library catalogs, circulation, logs, and users.
 * 
 * Prerequisite: 
 *   Run: npm install express mysql2 dotenv cors
 */

import express from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// -------------------------------------------------------------
// 1. MySQL Connection Pool Configured for Local XAMPP
// -------------------------------------------------------------
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',   // Default XAMPP has no password
  database: process.env.DB_NAME || 'athens_lms',
  port: parseInt(process.env.DB_PORT || '3306', 10), // Port 3306 (or 3307 if changed)
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0
});

// Helper function to query
async function query(sql, params) {
  const [results] = await pool.execute(sql, params);
  return results;
}

// -------------------------------------------------------------
// 2. Connection Health Check Endpoint
// -------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  try {
    const testResult = await query('SELECT 1 + 1 AS connectionTest', []);
    res.json({
      status: 'Connected successfully to local MySQL!',
      database: 'athens_lms',
      test: testResult[0]
    });
  } catch (error) {
    res.status(500).json({
      status: 'Database connection failed',
      error: error.message,
      help: 'Make sure XAMPP is started, and you created the "athens_lms" database using your phpMyAdmin at http://localhost/phpmyadmin'
    });
  }
});

// -------------------------------------------------------------
// 3. BOOKS ENDPOINTS (CRUD)
// -------------------------------------------------------------

// Retrieve all books
app.get('/api/books', async (req, res) => {
  try {
    const books = await query('SELECT * FROM books', []);
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add a book
app.post('/api/books', async (req, res) => {
  const { id, name, author, publisher, category, quantity, available_count, status } = req.body;
  try {
    await query(
      'INSERT INTO books (id, name, author, publisher, category, quantity, available_count, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name, author, publisher, category, quantity, available_count, status]
    );
    res.json({ success: true, message: 'Book created in local database!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update a book's details or availability counts
app.put('/api/books/:id', async (req, res) => {
  const { id } = req.params;
  const { name, author, publisher, category, quantity, available_count, status } = req.body;
  try {
    await query(
      'UPDATE books SET name = ?, author = ?, publisher = ?, category = ?, quantity = ?, available_count = ?, status = ? WHERE id = ?',
      [name, author, publisher, category, quantity, available_count, status, id]
    );
    res.json({ success: true, message: 'Book updated successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a book
app.delete('/api/books/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await query('DELETE FROM books WHERE id = ?', [id]);
    res.json({ success: true, message: 'Book deleted successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// -------------------------------------------------------------
// 4. USERS / MEMBERS ENDPOINTS
// -------------------------------------------------------------

// Retrieve all library staff/patrons
app.get('/api/users', async (req, res) => {
  try {
    const users = await query('SELECT id, username, role, name, contact FROM users', []);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User registration / adding a member
app.post('/api/users', async (req, res) => {
  const { id, username, password, role, name, contact } = req.body;
  try {
    await query(
      'INSERT INTO users (id, username, password, role, name, contact) VALUES (?, ?, ?, ?, ?, ?)',
      [id, username, password, role || 'Member', name, contact]
    );
    res.json({ success: true, message: 'User account created!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// -------------------------------------------------------------
// 5. CIRCULATION RECORDS ENDPOINTS (Issues & Returns)
// -------------------------------------------------------------

// Retrieve outstanding or past book issues
app.get('/api/issues', async (req, res) => {
  try {
    const issues = await query('SELECT * FROM issues', []);
    res.json(issues);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Issue a book to a member
app.post('/api/issues', async (req, res) => {
  const { id, book_id, user_id, issue_date, due_date } = req.body;
  try {
    // Start Transaction to guarantee data integrity
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
      // 1. Insert issue record
      await conn.query(
        'INSERT INTO issues (id, book_id, user_id, issue_date, due_date, status) VALUES (?, ?, ?, ?, ?, ?)',
        [id, book_id, user_id, issue_date, due_date, 'Issued']
      );

      // 2. Decrement availability check count inside books
      await conn.query(
        'UPDATE books SET available_count = available_count - 1 WHERE id = ?',
        [book_id]
      );
      
      await conn.commit();
      res.json({ success: true, message: 'Book issued successfully!' });
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Return an issued book and calculate fine amount
app.post('/api/issues/return/:id', async (req, res) => {
  const { id } = req.params;
  const { return_date, fine_amount, book_id } = req.body;
  try {
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    try {
      // 1. Update issue record with return date and status
      await conn.query(
        'UPDATE issues SET return_date = ?, fine_amount = ?, status = ? WHERE id = ?',
        [return_date, fine_amount || 0.00, 'Returned', id]
      );

      // 2. Increment book quantity counters again
      await conn.query(
        'UPDATE books SET available_count = available_count + 1 WHERE id = ?',
        [book_id]
      );

      await conn.commit();
      res.json({ success: true, message: 'Book returned and stock incremented!' });
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// -------------------------------------------------------------
// 6. GATE ATTENDANCE LOG BOOK ENDPOINTS
// -------------------------------------------------------------

// Retrieve gate logs
app.get('/api/attendance', async (req, res) => {
  try {
    const logs = await query('SELECT * FROM attendance ORDER BY check_in_date DESC', []);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Track a check-in action
app.post('/api/attendance/check-in', async (req, res) => {
  const { id, user_id, user_name, user_role, check_in_date, check_in_time } = req.body;
  try {
    await query(
      'INSERT INTO attendance (id, user_id, user_name, user_role, check_in_date, check_in_time, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, user_id, user_name, user_role, check_in_date, check_in_time, 'Present']
    );
    res.json({ success: true, message: 'Check-in registered successfully!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Track a check-out action
app.put('/api/attendance/check-out/:id', async (req, res) => {
  const { id } = req.params;
  const { check_out_time } = req.body;
  try {
    await query(
      'UPDATE attendance SET check_out_time = ?, status = ? WHERE id = ?',
      ["Completed", "Completed", id]
    );
    res.json({ success: true, message: 'Check-out completed!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// -------------------------------------------------------------
// 7. WEB FRONTEND ROUTING & STATIC ASSETS
// -------------------------------------------------------------
const __dirname = path.resolve();
app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start listening locally on port 3000
app.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`Athens LMS Backend running successfully on Local PC!`);
  console.log(`Open: http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
