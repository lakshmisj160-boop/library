import { Book, IssueRecord, EmailLog } from '../types';
import { getEmailLogs, saveEmailLogs } from '../data';

export interface AutomatedMailResult {
  sentCount: number;
  logs: EmailLog[];
}

/**
 * Scans active library issue records, identifies books approaching their due date or overdue,
 * and automatically triggers simulated transactional email alerts to their contact addresses.
 * Uses a unique deterministic log ID to completely prevent duplicate emails.
 * 
 * @param systemDate The current simulated date (YYYY-MM-DD)
 * @param issues The list of issue records
 * @param users The list of patrons/members
 * @param books The list of books in catalog
 */
export function processAutomatedEmails(
  systemDate: string,
  issues: IssueRecord[],
  users: any[],
  books: Book[]
): AutomatedMailResult {
  const currentLogs = getEmailLogs();
  const newLogs: EmailLog[] = [];
  const systemTime = new Date(systemDate).getTime();

  for (const issue of issues) {
    // Only care about active, checked-out books
    if (issue.status !== 'Issued') continue;

    const user = users.find((u) => u.id === issue.userId);
    const book = books.find((b) => b.id === issue.bookId);

    if (!user || !book) continue;

    const recipientEmail = user.contact || `${user.username}@university.edu`;
    const recipientName = user.name || user.username;
    const bookTitle = book.name;
    const dueDate = issue.dueDate;

    const dueTime = new Date(dueDate).getTime();
    // Calculate difference in calendar days
    const diffDays = Math.ceil((dueTime - systemTime) / (1000 * 60 * 60 * 24));

    let alertType: 'approaching' | 'overdue' | null = null;
    let subject = '';
    let body = '';

    if (diffDays < 0) {
      // OVERDUE
      alertType = 'overdue';
      const daysOverdue = Math.abs(diffDays);
      const fineToPay = daysOverdue * 10; // Rs. 10 per day

      subject = `⚠️ OVERDUE LIBRARY ALERT: "${bookTitle}"`;
      body = `Dear ${recipientName},\n\n` +
        `This is an automated notification from Athens Library Administration. Our records indicate that your checked-out copy of "${bookTitle}" (Book ID: ${book.id}) was due on ${dueDate} and is now OVERDUE by ${daysOverdue} day(s).\n\n` +
        `An administrative late fine has been applied to your account at Rs. 10.00 per day. Your current calculated late penalty for this book is Rs. ${fineToPay}.\n\n` +
        `Please return this book to the Circulation Desk immediately to prevent further penalty accumulation and restore your active student status.\n\n` +
        `Thank you for your cooperation.\n\n` +
        `Sincerely,\n` +
        `Athens Library Administration`;
    } else if (diffDays >= 0 && diffDays <= 3) {
      // APPROACHING DUE DATE (0 to 3 days remaining)
      alertType = 'approaching';
      const daysLeft = diffDays;
      const daysLabel = daysLeft === 0 ? 'TODAY' : `in ${daysLeft} day(s)`;

      subject = `⏰ Reminder: "${bookTitle}" due ${daysLabel}`;
      body = `Dear ${recipientName},\n\n` +
        `This is a courtesy reminder from the Athens Library Management Suite.\n\n` +
        `Your checked-out copy of "${bookTitle}" (Book ID: ${book.id}) is due for return on ${dueDate} (${daysLabel}).\n\n` +
        `To avoid late fee penalties (assessed at Rs. 10.00/day after the due date), please ensure the volume is returned to the library on or before its due date, or visit the circulation panel for renewals.\n\n` +
        `We hope you're enjoying your reading!\n\n` +
        `Sincerely,\n` +
        `Athens Library Administration`;
    }

    if (alertType) {
      // Construct a unique deterministic log ID to completely prevent duplicate emails
      const customLogId = `EM-${issue.id}-${alertType}`;

      // Check if this specific alert has already been sent
      const alreadySent = currentLogs.some((l) => l.id === customLogId);

      if (!alreadySent) {
        const newLogEntry: EmailLog = {
          id: customLogId,
          recipientEmail,
          recipientName,
          bookTitle,
          dueDate,
          sentDate: systemDate,
          subject,
          body
        };

        newLogs.push(newLogEntry);
        console.log(`[NotificationService] Automated ${alertType} email triggered & logged:\n` +
          `To: ${recipientEmail}\n` +
          `Subject: ${subject}\n` +
          `----------------------------------------`);
      }
    }
  }

  if (newLogs.length > 0) {
    const updatedLogs = [...newLogs, ...currentLogs]; // Keep newest at the top
    saveEmailLogs(updatedLogs);
    return {
      sentCount: newLogs.length,
      logs: newLogs
    };
  }

  return {
    sentCount: 0,
    logs: []
  };
}
