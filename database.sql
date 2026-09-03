-- =======================================================
-- Athens Library Management Suite (LMS) Database Schema
-- Compatible with XAMPP MySQL / MariaDB
-- Recommended Database Name: athens_lms
-- =======================================================

CREATE DATABASE IF NOT EXISTS athens_lms;
USE athens_lms;

-- 1. Users & Auth Table (Librarian Staff & Student Members)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Member', -- 'Admin' or 'Member'
    name VARCHAR(255) NOT NULL,
    contact VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Books Catalog Inventory Table
CREATE TABLE IF NOT EXISTS books (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    publisher VARCHAR(255),
    category VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    available_count INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Available'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Circulation Book Issues & Returns Table
CREATE TABLE IF NOT EXISTS issues (
    id VARCHAR(50) PRIMARY KEY,
    book_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE NULL,
    fine_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'Issued', -- 'Issued' or 'Returned'
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Gate Check-In/Check-Out Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    user_role VARCHAR(50) NOT NULL, -- 'Student' or 'Staff'
    check_in_date DATE NOT NULL,
    check_in_time VARCHAR(20) NOT NULL,
    check_out_time VARCHAR(20) NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Present' -- 'Present' or 'Completed'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Digital E-Books & Study Materials Share Table
CREATE TABLE IF NOT EXISTS digital_materials (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'PDF', -- 'PDF', 'Note', 'E-Book'
    file_simulated_name VARCHAR(255) NOT NULL,
    file_simulated_size VARCHAR(50) NOT NULL,
    download_count INT NOT NULL DEFAULT 0,
    shared_date DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Reader Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id VARCHAR(50) PRIMARY KEY,
    book_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    user_name VARCHAR(255) NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT NOT NULL,
    date DATE NOT NULL,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- =======================================================
-- INITIAL SEED DATA INSERTION
-- Matches exactly the initial dataset from src/data.ts
-- =======================================================

-- Seed Users & Password Credentials
INSERT IGNORE INTO users (id, username, password, role, name, contact) VALUES
('M001', 'john_doe', 'password', 'Member', 'John Doe', 'john.doe@university.edu'),
('M002', 'alice_smith', 'password', 'Member', 'Alice Smith', 'alice.smith@university.edu'),
('M003', 'bob_jones', 'password', 'Member', 'Bob Jones', 'bob.jones@university.edu'),
('M004', 'clara_m', 'password', 'Member', 'Clara Miller', 'clara.m@university.edu'),
('A001', 'admin', 'password', 'Admin', 'Sarah Jenkins (Librarian)', 'admin@library.edu');

-- Seed Books Inventory Catalog
INSERT IGNORE INTO books (id, name, author, publisher, category, quantity, available_count, status) VALUES
('B001', 'The Great Gatsby', 'F. Scott Fitzgerald', 'Scribner', 'Story', 5, 4, 'Available'),
('B002', 'To Kill a Mockingbird', 'Harper Lee', 'J.B. Lippincott & Co.', 'Story', 3, 3, 'Available'),
('B003', 'Introduction to Algorithms', 'Thomas H. Cormen', 'MIT Press', 'Programming', 4, 2, 'Available'),
('B004', 'A Brief History of Time', 'Stephen Hawking', 'Bantam Books', 'Science', 2, 1, 'Available'),
('B005', 'Clean Code', 'Robert C. Martin', 'Prentice Hall', 'Programming', 3, 3, 'Available'),
('B006', 'Programming TypeScript', 'Boris Cherny', 'O\'Reilly Media', 'Programming', 4, 4, 'Available'),
('B007', 'Eloquent JavaScript', 'Marijn Haverbeke', 'No Starch Press', 'Programming', 3, 3, 'Available'),
('B008', 'The Alchemist', 'Paulo Coelho', 'HarperOne', 'Story', 6, 6, 'Available'),
('B009', 'Harry Potter & the Sorcerer\'s Stone', 'J.K. Rowling', 'Scholastic', 'Story', 5, 5, 'Available'),
('B010', 'Watchmen Deluxe Edition', 'Alan Moore', 'DC Comics', 'Comics', 2, 2, 'Available'),
('B011', 'Spider-Man: Blue', 'Jeph Loeb', 'Marvel Comics', 'Comics', 3, 3, 'Available'),
('B012', 'Atomic Habits', 'James Clear', 'Avery', 'Other New Books', 8, 8, 'Available'),
('B101', 'Organic Chemistry Crash Syllabus', 'Prof. David Miller', 'Academic Press', 'Science', 5, 5, 'Available');

-- Seed History of Circulation Issues
INSERT IGNORE INTO issues (id, book_id, user_id, issue_date, due_date, return_date, fine_amount, status) VALUES
('I001', 'B003', 'M001', '2026-05-01', '2026-05-15', NULL, 0.00, 'Issued'),
('I002', 'B004', 'M002', '2026-05-10', '2026-05-24', NULL, 0.00, 'Issued'),
('I003', 'B001', 'M003', '2026-04-20', '2026-05-04', '2026-05-06', 20.00, 'Returned');

-- Seed Gate Attendance logs
INSERT IGNORE INTO attendance (id, user_id, user_name, user_role, check_in_date, check_in_time, check_out_time, status) VALUES
('AT001', 'M001', 'John Doe', 'Student', '2026-05-20', '09:15 AM', '11:30 AM', 'Completed'),
('AT002', 'A001', 'Sarah Jenkins', 'Staff', '2026-05-21', '08:00 AM', NULL, 'Present');

-- Seed Digital Shares list
INSERT IGNORE INTO digital_materials (id, title, author, category, type, file_simulated_name, file_simulated_size, download_count, shared_date) VALUES
('D001', 'Data Structures and Algorithms Study Guide', 'Computer Science Club', 'Computer Science', 'Note', 'dsa_notes_v3.pdf', '2.4 MB', 14, '2026-05-12'),
('D002', 'The Great Gatsby Study Companion & Bio', 'Department of English Literature', 'Fiction', 'PDF', 'gatsby_companion_materials.pdf', '1.2 MB', 8, '2026-05-15'),
('D003', 'Introduction to Quantum Information Theory', 'Dr. Michael Nelson', 'Science', 'E-Book', 'nelson_quantum_lectures.pdf', '15.8 MB', 31, '2026-05-01');

-- Seed Reviews
INSERT IGNORE INTO reviews (id, book_id, user_id, user_name, rating, review_text, date) VALUES
('R001', 'B001', 'M001', 'John Doe', 5, 'An absolute masterpiece of American literature. The prose is beautiful and evocative.', '2026-05-18'),
('R002', 'B002', 'M002', 'Alice Smith', 4, 'Loved the character of Atticus Finch. Very emotional and highly relevant even today.', '2026-05-19');
