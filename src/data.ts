/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Book, User, IssueRecord, StaffRecord } from './types';

// Initial books seed
const INITIAL_BOOKS: Book[] = [
  {
    id: 'B001',
    name: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    publisher: 'Scribner',
    category: 'Story',
    quantity: 5,
    availableCount: 4,
    status: 'Available'
  },
  {
    id: 'B002',
    name: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    publisher: 'J.B. Lippincott & Co.',
    category: 'Story',
    quantity: 3,
    availableCount: 3,
    status: 'Available'
  },
  {
    id: 'B003',
    name: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    publisher: 'MIT Press',
    category: 'Programming',
    quantity: 4,
    availableCount: 2,
    status: 'Available'
  },
  {
    id: 'B004',
    name: 'A Brief History of Time',
    author: 'Stephen Hawking',
    publisher: 'Bantam Books',
    category: 'Science',
    quantity: 2,
    availableCount: 1,
    status: 'Available'
  },
  {
    id: 'B005',
    name: 'Clean Code',
    author: 'Robert C. Martin',
    publisher: 'Prentice Hall',
    category: 'Programming',
    quantity: 3,
    availableCount: 3,
    status: 'Available'
  },
  {
    id: 'B006',
    name: 'Programming TypeScript',
    author: 'Boris Cherny',
    publisher: 'O\'Reilly Media',
    category: 'Programming',
    quantity: 4,
    availableCount: 4,
    status: 'Available'
  },
  {
    id: 'B007',
    name: 'Eloquent JavaScript',
    author: 'Marijn Haverbeke',
    publisher: 'No Starch Press',
    category: 'Programming',
    quantity: 3,
    availableCount: 3,
    status: 'Available'
  },
  {
    id: 'B008',
    name: 'The Alchemist',
    author: 'Paulo Coelho',
    publisher: 'HarperOne',
    category: 'Story',
    quantity: 6,
    availableCount: 6,
    status: 'Available'
  },
  {
    id: 'B009',
    name: 'Harry Potter & the Sorcerer\'s Stone',
    author: 'J.K. Rowling',
    publisher: 'Scholastic',
    category: 'Story',
    quantity: 5,
    availableCount: 5,
    status: 'Available'
  },
  {
    id: 'B010',
    name: 'Watchmen Deluxe Edition',
    author: 'Alan Moore',
    publisher: 'DC Comics',
    category: 'Comics',
    quantity: 2,
    availableCount: 2,
    status: 'Available'
  },
  {
    id: 'B011',
    name: 'Spider-Man: Blue',
    author: 'Jeph Loeb',
    publisher: 'Marvel Comics',
    category: 'Comics',
    quantity: 3,
    availableCount: 3,
    status: 'Available'
  },
  {
    id: 'B012',
    name: 'Atomic Habits',
    author: 'James Clear',
    publisher: 'Avery',
    category: 'Other New Books',
    quantity: 8,
    availableCount: 8,
    status: 'Available'
  },
  {
    id: 'B101',
    name: 'Organic Chemistry Crash Syllabus',
    author: 'Prof. David Miller',
    publisher: 'Academic Press',
    category: 'Science',
    quantity: 5,
    availableCount: 5,
    status: 'Available'
  }
];

// Seed logins with roles and passwords (simulated user database)
export const INITIAL_USER_AUTH = [
  { id: 'M001', username: 'john_doe', password: 'password', role: 'Member', name: 'John Doe', contact: 'john.doe@university.edu' },
  { id: 'M002', username: 'alice_smith', password: 'password', role: 'Member', name: 'Alice Smith', contact: 'alice.smith@university.edu' },
  { id: 'M003', username: 'bob_jones', password: 'password', role: 'Member', name: 'Bob Jones', contact: 'bob.jones@university.edu' },
  { id: 'M004', username: 'clara_m', password: 'password', role: 'Member', name: 'Clara Miller', contact: 'clara.m@university.edu' },
  { id: 'A001', username: 'admin', password: 'password', role: 'Admin', name: 'Sarah Jenkins (Librarian)', contact: 'admin@library.edu' }
];

// Initial Staff records
const INITIAL_STAFF: StaffRecord[] = [
  { id: 'S001', name: 'Sarah Jenkins', username: 'admin' },
  { id: 'S002', name: 'David Miller', username: 'david_staff' }
];

// Initial Issue records
// System date starts around: 2026-05-21
const INITIAL_ISSUES: IssueRecord[] = [
  {
    id: 'I001',
    bookId: 'B003', // Intro to Algorithms (qty used: 1)
    userId: 'M001', // John Doe
    issueDate: '2026-05-01',
    dueDate: '2026-05-15', // Overdue relative to 2026-05-21
    returnDate: null,
    fineAmount: 0,
    status: 'Issued'
  },
  {
    id: 'I002',
    bookId: 'B004', // A Brief History of Time (qty used: 1)
    userId: 'M002', // Alice Smith
    issueDate: '2026-05-10',
    dueDate: '2026-05-24', // Not overdue yet
    returnDate: null,
    fineAmount: 0,
    status: 'Issued'
  },
  {
    id: 'I003',
    bookId: 'B001', // Great Gatsby (qty used: total returned)
    userId: 'M003', // Bob Jones
    issueDate: '2026-04-20',
    dueDate: '2026-05-04',
    returnDate: '2026-05-06', // Returned 2 days late
    fineAmount: 20, // 10 currency units per day
    status: 'Returned'
  }
];

// Initial seed for reviews
const INITIAL_REVIEWS: any[] = [
  {
    id: 'R001',
    bookId: 'B001',
    userId: 'M001',
    userName: 'John Doe',
    rating: 5,
    reviewText: 'An absolute masterpiece of American literature. The prose is beautiful and evocative.',
    date: '2026-05-18'
  },
  {
    id: 'R002',
    bookId: 'B002',
    userId: 'M002',
    userName: 'Alice Smith',
    rating: 4,
    reviewText: 'Loved the character of Atticus Finch. Very emotional and highly relevant even today.',
    date: '2026-05-19'
  }
];

// Initial seed for attendance
const INITIAL_ATTENDANCE: any[] = [
  {
    id: 'AT001',
    userId: 'M001',
    userName: 'John Doe',
    userRole: 'Student',
    checkInDate: '2026-05-20',
    checkInTime: '09:15 AM',
    checkOutTime: '11:30 AM',
    status: 'Completed'
  },
  {
    id: 'AT002',
    userId: 'A001',
    userName: 'Sarah Jenkins',
    userRole: 'Staff',
    checkInDate: '2026-05-21',
    checkInTime: '08:00 AM',
    checkOutTime: null,
    status: 'Present'
  }
];

// Initial seed for digital library shares
const INITIAL_DIGITAL: any[] = [
  {
    id: 'D001',
    title: 'Data Structures and Algorithms Study Guide',
    author: 'Computer Science Club',
    category: 'Computer Science',
    type: 'Note',
    fileSimulatedName: 'dsa_notes_v3.pdf',
    fileSimulatedSize: '2.4 MB',
    downloadCount: 14,
    sharedDate: '2026-05-12'
  },
  {
    id: 'D002',
    title: 'The Great Gatsby Study Companion & Bio',
    author: 'Department of English Literature',
    category: 'Fiction',
    type: 'PDF',
    fileSimulatedName: 'gatsby_companion_materials.pdf',
    fileSimulatedSize: '1.2 MB',
    downloadCount: 8,
    sharedDate: '2026-05-15'
  },
  {
    id: 'D003',
    title: 'Introduction to Quantum Information Theory',
    author: 'Dr. Michael Nelson',
    category: 'Science',
    type: 'E-Book',
    fileSimulatedName: 'nelson_quantum_lectures.pdf',
    fileSimulatedSize: '15.8 MB',
    downloadCount: 31,
    sharedDate: '2026-05-01'
  }
];

// LocalStorage Helper Keys
const BOOKS_KEY = 'lms_books_v2';
const USERS_KEY = 'lms_users_v1';
const ISSUES_KEY = 'lms_issues_v1';
const SYSTEM_DATE_KEY = 'lms_system_date_v1';
const STAFF_KEY = 'lms_staff_v1';
const REVIEWS_KEY = 'lms_reviews_v1';
const ATTENDANCE_KEY = 'lms_attendance_v1';
const DIGITAL_KEY = 'lms_digital_v1';
const EMAILLOG_KEY = 'lms_emaillog_v1';

// Get today's default simulated date
export const DEFAULT_CURRENT_DATE = '2026-05-21';

// Initialise storage if empty
export function initializeStorage() {
  if (!localStorage.getItem(BOOKS_KEY)) {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(INITIAL_BOOKS));
  }
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USER_AUTH));
  }
  if (!localStorage.getItem(ISSUES_KEY)) {
    localStorage.setItem(ISSUES_KEY, JSON.stringify(INITIAL_ISSUES));
  }
  if (!localStorage.getItem(STAFF_KEY)) {
    localStorage.setItem(STAFF_KEY, JSON.stringify(INITIAL_STAFF));
  }
  if (!localStorage.getItem(SYSTEM_DATE_KEY)) {
    localStorage.setItem(SYSTEM_DATE_KEY, DEFAULT_CURRENT_DATE);
  }
  if (!localStorage.getItem(REVIEWS_KEY)) {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(INITIAL_REVIEWS));
  }
  if (!localStorage.getItem(ATTENDANCE_KEY)) {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(INITIAL_ATTENDANCE));
  }
  if (!localStorage.getItem(DIGITAL_KEY)) {
    localStorage.setItem(DIGITAL_KEY, JSON.stringify(INITIAL_DIGITAL));
  }
  if (!localStorage.getItem(EMAILLOG_KEY)) {
    localStorage.setItem(EMAILLOG_KEY, JSON.stringify([]));
  }
}

// Getters and Setters
export function getReviews(): any[] {
  initializeStorage();
  return JSON.parse(localStorage.getItem(REVIEWS_KEY) || '[]');
}

export function saveReviews(reviews: any[]) {
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
}

export function getAttendance(): any[] {
  initializeStorage();
  return JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || '[]');
}

export function saveAttendance(records: any[]) {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
}

export function getDigitalMaterials(): any[] {
  initializeStorage();
  return JSON.parse(localStorage.getItem(DIGITAL_KEY) || '[]');
}

export function saveDigitalMaterials(materials: any[]) {
  localStorage.setItem(DIGITAL_KEY, JSON.stringify(materials));
}

export function getEmailLogs(): any[] {
  initializeStorage();
  return JSON.parse(localStorage.getItem(EMAILLOG_KEY) || '[]');
}

export function saveEmailLogs(logs: any[]) {
  localStorage.setItem(EMAILLOG_KEY, JSON.stringify(logs));
}

// Fine amount per day overdue: Rs. 10 / $10
export const FINE_RATE_PER_DAY = 10;

export function getSystemDate(): string {
  initializeStorage();
  return localStorage.getItem(SYSTEM_DATE_KEY) || DEFAULT_CURRENT_DATE;
}

export function setSystemDate(dateStr: string) {
  localStorage.setItem(SYSTEM_DATE_KEY, dateStr);
}

// Calculate the late fine based on a custom current date
export function computeFine(dueDateStr: string, returnDateStr: string | null, comparisonDateStr: string): number {
  const due = new Date(dueDateStr);
  const end = returnDateStr ? new Date(returnDateStr) : new Date(comparisonDateStr);

  const diffTime = end.getTime() - due.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    return diffDays * FINE_RATE_PER_DAY;
  }
  return 0;
}

export function getBooks(): Book[] {
  initializeStorage();
  const books = JSON.parse(localStorage.getItem(BOOKS_KEY) || '[]');
  // Keep availability counts accurate
  return books.map((b: Book) => ({
    ...b,
    status: b.availableCount > 0 ? 'Available' : 'Out of Stock'
  }));
}

export function saveBooks(books: Book[]) {
  localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

export function getUsers(): typeof INITIAL_USER_AUTH {
  initializeStorage();
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

export function saveUsers(users: typeof INITIAL_USER_AUTH) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getStaff(): StaffRecord[] {
  initializeStorage();
  return JSON.parse(localStorage.getItem(STAFF_KEY) || '[]');
}

export function saveStaff(staff: StaffRecord[]) {
  localStorage.setItem(STAFF_KEY, JSON.stringify(staff));
}

export function getIssues(): IssueRecord[] {
  initializeStorage();
  const rawIssues = JSON.parse(localStorage.getItem(ISSUES_KEY) || '[]');
  const systemDate = getSystemDate();

  // Re-calculate dynamic fine for active issues based on current simulated system date
  return rawIssues.map((issue: IssueRecord) => {
    if (issue.status === 'Issued') {
      return {
        ...issue,
        fineAmount: computeFine(issue.dueDate, null, systemDate)
      };
    }
    return issue;
  });
}

export function saveIssues(issues: IssueRecord[]) {
  localStorage.setItem(ISSUES_KEY, JSON.stringify(issues));
}
