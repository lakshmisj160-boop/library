# Local Setup Guide: Athens Library Management Suite

This guide explains how to fix the common XAMPP MySQL crashes, how to download this project, run it completely on your local computer, and connect your Node backend to your XAMPP MySQL database.

---

## Part 1: How to Fix XAMPP MySQL "Shutdown Unexpectedly" Error

This error is very common on Windows computers. It usually happens for two reasons:

### Reason A: Another MySQL/MariaDB is already running on Port 3306
If you already have a stand-alone MySQL server or another database tool installed on your computer, port `3306` is already occupied, preventing XAMPP's MySQL from starting.

**The Fix:**
1. Open your **XAMPP Control Panel**.
2. Click the **Config** button next to MySQL and select **my.ini**.
3. Press `Ctrl + F` and search for **`3306`**.
4. Change **both** lines that say `port = 3306` to a different number, like **`3307`** or **`3308`**:
   - `port = 3307`
   - `port = 3307`
5. Save the file and close it.
6. Click **Start** next to MySQL in XAMPP again. It will now run on port 3307 successfully!

### Reason B: Corrupted Database Files
If your PC crashed or shut down turn-off improperly while MySQL was running, the binary logs inside XAMPP can get corrupted.

**The Fix (Safe Method):**
1. Open your XAMPP folder (usually `C:\xampp`).
2. Go to `C:\xampp\mysql`.
3. Highlight the folder named **`data`** and rename it to **`data_old`**.
4. Create a brand-new empty folder and name it **`data`**.
5. Go inside `C:\xampp\mysql\backup`. Copy **everything** inside this folder and paste it into your new empty **`data`** folder.
6. Go back into `C:\xampp\mysql\data_old`. Copy **only your database folders** (e.g. `athens_lms`) and your **`ibdata1`** file.
7. Paste them into the new **`data`** folder, overwriting any existing files if prompted.
8. Start MySQL in XAMPP! It will start up perfectly without losing any of your schemas or tables.

---

## Part 2: How to Run This Project Completely Locally on Your Computer

To run this React & Express stack project on your own machine without using the website:

### Step 1: Export/Download this Project
1. In Google AI Studio, look at the **settings menu** or the top header.
2. Click **Export** or **Download ZIP** to save the entire codebase as a `.zip` file.
3. Extract the `.zip` file into a folder on your computer (for example, `C:\Projects\AthensLibrary`).

### Step 2: Install Node.js
If you don't have Node.js installed on your PC:
1. Download the recommended LTS version from [https://nodejs.org/](https://nodejs.org/).
2. Run the installer and click Next through all the prompt windows.

### Step 3: Start Node/Express and React in Dev Mode
1. Open **Command Prompt** (cmd) or your terminal in VS Code.
2. Navigate to your project directory. For example:
   ```bash
   cd C:\Projects\AthensLibrary
   ```
3. Run the following command to download all necessary libraries:
   ```bash
   npm install
   ```
4. Once completed, launch the application server locally by typing:
   ```bash
   npm run dev
   ```
5. Open your web browser and go to:
   ```
   http://localhost:3000
   ```
   Your app is now running fully on your local machine!

---

## Part 3: Connect the Backend to XAMPP MySQL

If you want the Node.js Express server to read and write directly to your MySQL database in XAMPP instead of using your browser's local storage:

### 1. Install MySQL Client for Node
Run this command in your project terminal:
```bash
npm install mysql2
```

### 2. Node Backend Connection Code
Use the template below as your updated backend server (`server-mysql.js`) or replace `server.ts` with it. It connects directly to your XAMPP server on port 3306 (or 3307 if you changed it) and automatically queries your `athens_lms` database!

```javascript
import express from 'express';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
app.use(express.json());

// Create the MySQL connection pool
const db = mysql.createPool({
  host: 'localhost',      // Your XAMPP MySQL host
  user: 'root',           // Default XAMPP MySQL user
  password: '',           // Default XAMPP MySQL has no password
  database: 'athens_lms', // Your local database name
  port: 3306,             // Change to 3307 if you changed XAMPP port!
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test Connection Endpoint
app.get('/api/db-status', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS solution');
    res.json({ status: "Connected successfully to XAMPP MySQL", test: rows });
  } catch (err) {
    res.status(500).json({ status: "Database connection failed", error: err.message });
  }
});

// ===== Example API Routes connecting directly to MySQL DB =====

// Get All Books from XAMPP MySQL
app.get('/api/books', async (req, res) => {
  try {
    const [books] = await db.query('SELECT * FROM books');
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a New Book to XAMPP MySQL
app.post('/api/books', async (req, res) => {
  const { id, name, author, publisher, category, quantity, available_count, status } = req.body;
  try {
    await db.query(
      'INSERT INTO books (id, name, author, publisher, category, quantity, available_count, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name, author, publisher, category, quantity, available_count, status]
    );
    res.json({ success: true, message: "Book added to XAMPP database!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend MySQL Server listening on http://localhost:${PORT}`);
});
```

Using this guide, you have complete control over running the database locally!
