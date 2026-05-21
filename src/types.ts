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
