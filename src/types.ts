/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Book {
  id: string; // Book ID, e.g. B001
  name: string;
  author: string;
  publisher: string;
  category: string;
  quantity: number;
  availableCount: number; // how many are currently on shelf
  status: 'Available' | 'Out of Stock';
}

export interface User {
  id: string; // User ID, e.g. M001
  username: string;
  role: 'Admin' | 'Member';
  contactDetails: string;
}

export interface IssueRecord {
  id: string; // Issue ID, e.g. I001
  bookId: string;
  userId: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  returnDate: string | null; // YYYY-MM-DD or null
  fineAmount: number;
  status: 'Issued' | 'Returned';
}

export interface StaffRecord {
  id: string;
  name: string;
  username: string;
}

export interface BookReview {
  id: string;
  bookId: string;
  userId: string;
  userName: string;
  rating: number; // 1 to 5 stars
  reviewText: string;
  date: string; // YYYY-MM-DD
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  userRole: 'Student' | 'Staff';
  checkInDate: string; // YYYY-MM-DD
  checkInTime: string; // HH:MM AM/PM
  checkOutTime: string | null; // HH:MM AM/PM or null
  status: 'Present' | 'Completed';
}

export interface DigitalMaterial {
  id: string;
  title: string;
  author: string;
  category: string;
  type: 'Note' | 'PDF' | 'E-Book';
  fileSimulatedName: string;
  fileSimulatedSize: string;
  downloadCount: number;
  sharedDate: string;
}

export interface EmailLog {
  id: string;
  recipientEmail: string;
  recipientName: string;
  bookTitle: string;
  dueDate: string;
  sentDate: string;
  subject: string;
  body: string;
}
