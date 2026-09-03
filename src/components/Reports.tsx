/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { useState } from 'react';
import { Book, IssueRecord, EmailLog } from '../types';
import { FileText, Award, DollarSign, Layers, CheckCircle, HelpCircle, User, PieChart as PieIcon, BarChart2, Mail, Clock, TrendingUp, Calendar, Download } from 'lucide-react';
import { getEmailLogs, saveEmailLogs, getSystemDate, computeFine } from '../data';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar } from 'recharts';
import { jsPDF } from 'jspdf';

interface ReportsProps {
  books: Book[];
  users: Array<{ id: string; username: string; name: string; contact: string; role: string }>;
  issues: IssueRecord[];
}

export default function Reports({ books, users, issues }: ReportsProps) {
  const [activeReportTab, setActiveReportTab] = useState<'Overview' | 'Availability' | 'Issued' | 'Fines' | 'Email Logs'>('Overview');
  const [selectedMail, setSelectedMail] = useState<EmailLog | null>(null);
  const emailLogs = getEmailLogs();

  // Fine Trend Chart configs & computations
  const [fineChartMode, setFineChartMode] = useState<'incremental' | 'cumulative'>('incremental');
  const activeSystemDate = getSystemDate();

  // Generate 30-day chronological dataset of library fines
  const generateFineHistory = () => {
    const history = [];
    const current = new Date(activeSystemDate);

    for (let i = 29; i >= 0; i--) {
      const d = new Date(current);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      // Cumulative Pool (total fine outstanding on dateStr)
      const cumulativePool = issues.reduce((sum, issue) => {
        if (issue.issueDate > dateStr) return sum;

        if (issue.status === 'Issued') {
          return sum + computeFine(issue.dueDate, null, dateStr);
        } else {
          const retDate = issue.returnDate || '';
          if (retDate && retDate <= dateStr) {
            return sum + issue.fineAmount;
          } else {
            return sum + computeFine(issue.dueDate, null, dateStr);
          }
        }
      }, 0);

      // Incremental Accrual adding Rs.10 per book past its dueDate on dateStr
      const incrementalAccrual = issues.reduce((sum, issue) => {
        if (dateStr <= issue.dueDate) return sum;
        if (issue.issueDate > dateStr) return sum;

        let activeOverdue = false;
        if (issue.status === 'Issued') {
          activeOverdue = true;
        } else {
          const retDate = issue.returnDate || '';
          activeOverdue = !retDate || dateStr <= retDate;
        }

        return sum + (activeOverdue ? 10 : 0);
      }, 0);

      // Formatting UTC calendar label, e.g., "May 12"
      const dateObj = new Date(dateStr);
      const label = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

      history.push({
        date: dateStr,
        label,
        incremental: incrementalAccrual,
        cumulative: cumulativePool,
      });
    }
    return history;
  };

  const fineHistoryData = generateFineHistory();

  // Metadata summaries for dashboard indicators
  const totalIncrementalAllDays = fineHistoryData.reduce((acc, h) => acc + h.incremental, 0);
  const peakIncremental = Math.max(...fineHistoryData.map(h => h.incremental));
  const peakCumulative = Math.max(...fineHistoryData.map(h => h.cumulative));

  // Stats
  const totalBookCount = books.reduce((acc, b) => acc + b.quantity, 0);
  const totalAvailableCount = books.reduce((acc, b) => acc + b.availableCount, 0);
  const totalIssuedCount = totalBookCount - totalAvailableCount;
  const activeOverdueIssues = issues.filter(i => i.status === 'Issued' && i.fineAmount > 0).length;
  const cumulativeFines = issues.reduce((acc, current) => acc + current.fineAmount, 0);

  // Availability ratios
  const availPercent = totalBookCount > 0 ? Math.round((totalAvailableCount / totalBookCount) * 100) : 0;

  // Group books by category for chart
  const categorySummary = books.reduce((acc: { [key: string]: { total: number; avail: number } }, b) => {
    if (!acc[b.category]) {
      acc[b.category] = { total: 0, avail: 0 };
    }
    acc[b.category].total += b.quantity;
    acc[b.category].avail += b.availableCount;
    return acc;
  }, {});

  const categoryList = Object.keys(categorySummary).map(cat => ({
    name: cat,
    total: categorySummary[cat].total,
    avail: categorySummary[cat].avail
  }));

  // Top fined members report
  const memberFineList = users
    .map(u => {
      const uIssues = issues.filter(i => i.userId === u.id);
      const totalFine = uIssues.reduce((sum, current) => sum + current.fineAmount, 0);
      const activeCheckedOut = uIssues.filter(i => i.status === 'Issued').length;
      return {
        id: u.id,
        name: u.name,
        contact: u.contact,
        activeCount: activeCheckedOut,
        totalFine
      };
    })
    .filter(m => m.totalFine > 0)
    .sort((a, b) => b.totalFine - a.totalFine);

  const addPageDecoration = (doc: any, titleStr: string, dateStr: string) => {
    doc.setDrawColor(220, 225, 230);
    doc.setLineWidth(0.5);
    doc.line(15, 12, 195, 12);
    doc.line(15, 283, 195, 283);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 130, 140);
    doc.text(`Athens Sentinel Library Registrar • Report Date: ${dateStr}`, 15, 287);
    doc.text(`Confidential - Automated System Output`, 195, 287, { align: 'right' });
    
    doc.setFontSize(7);
    doc.text(`${titleStr}`, 15, 10);
  };

  const downloadPDFReport = () => {
    const doc = new jsPDF();
    
    // Page 1: EXECUTIVE BRIEFING
    // Title Banner
    doc.setFillColor(15, 23, 42); // slate-900 / dark blue
    doc.rect(15, 20, 180, 24, 'F');
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text("ATHENS SENTINEL LIBRARY REGISTRATION SYSTEM", 20, 30);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(190, 200, 210);
    doc.text(`Official Executive System Report • Archive Date: ${activeSystemDate}`, 20, 38);
    
    // Core Metrics Cards Layout
    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.setLineWidth(0.5);
    
    // Card 1: Books
    doc.rect(15, 52, 56, 28, 'FD');
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text(`${totalBookCount}`, 20, 68);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("TOTAL DISK VOLUMES", 20, 60);
    doc.text(`${books.length} unique titles`, 20, 74);
    
    // Card 2: Shared Shelf Available
    doc.rect(77, 52, 56, 28, 'FD');
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(16, 185, 129); // emerald-550
    doc.text(`${totalAvailableCount}`, 82, 68);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("ACTIVE SHELF COPIES", 82, 60);
    doc.text(`${availPercent}% shelf ratio`, 82, 74);
    
    // Card 3: Borrowings & Circulation
    doc.rect(139, 52, 56, 28, 'FD');
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(239, 68, 68); // red-500
    doc.text(`${totalIssuedCount}`, 144, 68);
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("VOLUMES OUTSTANDING", 144, 60);
    doc.text(`${activeOverdueIssues} overdue active`, 144, 74);

    // Administrative Info Grid
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("ADMINISTRATIVE LEDGER OVERVIEW", 15, 92);
    
    // Table content layout for categories
    doc.setDrawColor(241, 245, 249);
    doc.line(15, 96, 195, 96);
    
    let y = 104;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text("CATEGORY/GENRE NAME", 18, 100);
    doc.text("RECORDS", 100, 100);
    doc.text("ON-SHELF", 130, 100);
    doc.text("OUTSTANDING", 160, 100);
    
    categoryList.forEach((cat) => {
      doc.setFillColor(255, 255, 255);
      doc.rect(15, y - 5, 180, 8, 'F');
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(cat.name, 18, y);
      
      doc.setFont("Helvetica", "normal");
      doc.text(`${cat.total}`, 100, y);
      doc.text(`${cat.avail}`, 130, y);
      doc.text(`${cat.total - cat.avail}`, 160, y);
      
      doc.setDrawColor(241, 245, 249);
      doc.line(15, y + 3, 195, y + 3);
      y += 8;
    });

    // Monetary Section
    y += 10;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("FINANCIAL LIABILITY REGISTRATION", 15, y);
    
    y += 4;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, y, 195, y);
    
    y += 8;
    doc.setFillColor(254, 242, 242); // light red-50
    doc.rect(15, y - 5, 180, 18, 'F');
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(153, 27, 27); // deep red
    doc.text(`Total Cumulative Fines Owed: Rs. ${cumulativeFines}`, 20, y + 2);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(127, 29, 29);
    doc.text(`Calculated automatically from ${activeOverdueIssues} outstanding items requiring return dues.`, 20, y + 8);

    addPageDecoration(doc, "SECTION 1 - SYSTEM PERFORMANCE SUMMARY", activeSystemDate);

    // ===================================
    // Page 2: INVENTORY DETAIL CATALOGUE
    // ===================================
    doc.addPage();
    addPageDecoration(doc, "SECTION 2 - CATALOG INVENTORY RECORD SHEETS", activeSystemDate);
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text("COMPLETE LIBRARY INVENTORY REGISTRY", 15, 24);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(`Listing of all cataloged volumes and operational availability rates.`, 15, 30);
    
    // Header for Table
    doc.setFillColor(30, 41, 59); // dark slate Slate-800
    doc.rect(15, 36, 180, 8, 'F');
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("ID", 18, 41.5);
    doc.text("TITLE / AUTHOR", 35, 41.5);
    doc.text("CATEGORY", 115, 41.5);
    doc.text("PUBLISHER", 145, 41.5);
    doc.text("STATUS", 178, 41.5);
    
    let itemY = 48;
    books.forEach((book, idx) => {
      // Automatic page break if we exceed standard text boundaries
      if (itemY > 265) {
        doc.addPage();
        addPageDecoration(doc, "SECTION 2 - CATALOG INVENTORY RECORD SHEETS (CONT.)", activeSystemDate);
        
        // Re-draw table header
        doc.setFillColor(30, 41, 59);
        doc.rect(15, 20, 180, 8, 'F');
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text("ID", 18, 25.5);
        doc.text("TITLE / AUTHOR", 35, 25.5);
        doc.text("CATEGORY", 115, 25.5);
        doc.text("PUBLISHER", 145, 25.5);
        doc.text("STATUS", 178, 25.5);
        
        itemY = 32;
      }
      
      // Zebra stripe backgrounds
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, itemY - 4, 180, 9, 'F');
      }
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(79, 70, 229); // blue-650
      doc.text(book.id, 18, itemY + 1.5);
      
      // Let's truncate long text to avoid overlapping values
      const truncName = book.name.length > 44 ? book.name.substring(0, 41) + '...' : book.name;
      const truncAuthor = book.author.length > 30 ? book.author.substring(0, 27) + '...' : book.author;
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text(truncName, 35, itemY);
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`By ${truncAuthor}`, 35, itemY + 3.5);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(30, 41, 59);
      doc.text(book.category, 115, itemY + 1.5);
      
      const truncPub = book.publisher.length > 20 ? book.publisher.substring(0, 18) + '...' : book.publisher;
      doc.text(truncPub, 145, itemY + 1.5);
      
      const isAvailable = book.availableCount > 0;
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7);
      if (isAvailable) {
        doc.setTextColor(5, 150, 105); // green
        doc.text(`${book.availableCount}/${book.quantity} Shelf`, 178, itemY + 1.5);
      } else {
        doc.setTextColor(220, 38, 38); // red
        doc.text("OUT OF STOCK", 178, itemY + 1.5);
      }
      
      itemY += 9.5;
    });

    // ===================================
    // Page 3: CIRCULATION RECORD SHEETS
    // ===================================
    doc.addPage();
    addPageDecoration(doc, "SECTION 3 - CIRCULATION CHECKOUT REGISTER AUDIT", activeSystemDate);
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text("ACTIVE CIRCULATION & ISSUES REGISTER", 15, 24);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8.5);
    doc.text(`Listing of active or historic borrow events and current overdue fine indexes.`, 15, 30);
    
    // Header for Table
    doc.setFillColor(30, 41, 59); // Slate-800
    doc.rect(15, 36, 180, 8, 'F');
    
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("ISSUE ID", 18, 41.5);
    doc.text("BOOK", 38, 41.5);
    doc.text("BORROWER", 100, 41.5);
    doc.text("DATES (ISSUE / DUE)", 135, 41.5);
    doc.text("ACCUM. FINE", 175, 41.5);
    
    let issueY = 48;
    issues.forEach((issue, idx) => {
      // Automatic page break
      if (issueY > 265) {
        doc.addPage();
        addPageDecoration(doc, "SECTION 3 - CIRCULATION CHECKOUT (CONT.)", activeSystemDate);
        
        // Re-draw table header
        doc.setFillColor(30, 41, 59);
        doc.rect(15, 20, 180, 8, 'F');
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(255, 255, 255);
        doc.text("ISSUE ID", 18, 25.5);
        doc.text("BOOK", 38, 25.5);
        doc.text("BORROWER", 100, 25.5);
        doc.text("DATES (ISSUE / DUE)", 135, 25.5);
        doc.text("ACCUM. FINE", 175, 25.5);
        
        issueY = 32;
      }
      
      const bookObj = books.find(b => b.id === issue.bookId);
      const userObj = users.find(u => u.id === issue.userId);
      const bookName = bookObj?.name || issue.bookId;
      const userName = userObj?.name || issue.userId;
      
      // Zebra striping
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, issueY - 4, 180, 9, 'F');
      }
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(issue.id, 18, issueY + 1.5);
      
      const truncBName = bookName.length > 32 ? bookName.substring(0, 29) + '...' : bookName;
      doc.setTextColor(15, 23, 42);
      doc.text(truncBName, 38, issueY + 1.5);
      
      const truncUName = userName.length > 20 ? userName.substring(0, 18) + '...' : userName;
      doc.setFont("Helvetica", "normal");
      doc.text(`${truncUName} (${issue.userId})`, 100, issueY + 1.5);
      
      doc.setFont("Helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`${issue.issueDate} to ${issue.dueDate}`, 135, issueY + 1.5);
      
      doc.setFont("Helvetica", "bold");
      doc.setFontSize(7.5);
      if (issue.fineAmount > 0) {
        doc.setTextColor(185, 28, 28); // red
        doc.text(`Rs. ${issue.fineAmount}`, 175, issueY + 1.5);
      } else {
        doc.setTextColor(5, 150, 105); // green
        doc.text(`Rs. 0`, 175, issueY + 1.5);
      }
      
      issueY += 9.5;
    });
    
    // Add official digital seal at page 3 bottom if there's space, else add another page
    if (issueY > 210) {
      doc.addPage();
      addPageDecoration(doc, "ORGANIZATIONAL CERTIFICATION & END SIGNATURES", activeSystemDate);
      issueY = 40;
    }
    
    issueY += 15;
    doc.setDrawColor(203, 213, 225);
    doc.line(15, issueY, 195, issueY);
    
    issueY += 10;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text("ORGANIZATIONAL ASSURANCES & SYSTEM INTEGRITY", 15, issueY);
    
    issueY += 5;
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("Athens Sentinel Library Registrars declare that all data contained herein represents real-time operational inventories", 15, issueY);
    doc.text("audited synchronously on the dates verified below.", 15, issueY + 4);
    
    issueY += 16;
    doc.setDrawColor(148, 163, 184);
    
    // Left signature line
    doc.line(20, issueY, 80, issueY);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text("SARAH JENKINS", 20, issueY + 4);
    doc.setFont("Helvetica", "normal");
    doc.text("Librarian & Inventory Registrar", 20, issueY + 8);
    
    // Right signature line
    doc.line(130, issueY, 190, issueY);
    doc.setFont("Helvetica", "bold");
    doc.text("SYSTEM REGISTER KERNEL", 130, issueY + 4);
    doc.setFont("Helvetica", "normal");
    doc.text("Athens Digital Sentinel Engine", 130, issueY + 8);
    
    doc.save(`Athens_Library_System_Report_${activeSystemDate}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50 p-4 rounded-xl border border-gray-150 shadow-2xs">
        <div>
          <h2 className="text-xl font-bold text-gray-950 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            Library Analytics & Reports Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            View real-time audits of book availability, active circulations, and financial fine listings
          </p>
        </div>
        <button
          type="button"
          id="btn-download-pdf-report"
          onClick={downloadPDFReport}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all focus:ring-2 focus:ring-indigo-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download PDF Report
        </button>
      </div>

      {/* Dashboard Bento Grid Overview Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-gray-150 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Catalog Volumes</div>
            <div className="text-xl font-bold text-gray-900 mt-0.5">{totalBookCount}</div>
            <p className="text-[10px] text-gray-500">{books.length} unique titles</p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-gray-150 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-600 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Available on Shelf</div>
            <div className="text-xl font-bold text-gray-900 mt-0.5">{totalAvailableCount}</div>
            <p className="text-[10px] text-emerald-600 font-semibold">{availPercent}% available ratio</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-gray-150 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 rounded-lg text-orange-600 shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Currently Issued Out</div>
            <div className="text-xl font-bold text-gray-900 mt-0.5">{totalIssuedCount}</div>
            <p className="text-[10px] text-gray-500">{issues.filter(i => i.status === 'Issued').length} members active</p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-gray-150 p-4 rounded-xl flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 rounded-lg text-rose-600 shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Outstanding Overdues</div>
            <div className="text-xl font-bold text-gray-900 mt-0.5">{activeOverdueIssues}</div>
            <p className="text-[10px] text-rose-600 font-medium">Fines calculating daily</p>
          </div>
        </div>

        {/* Metric 5 */}
        <div className="bg-white border border-gray-150 p-4 rounded-xl flex items-center gap-3 col-span-2 lg:col-span-1">
          <div className="p-2.5 bg-yellow-50 rounded-lg text-yellow-600 shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Cumulative Fines</div>
            <div className="text-xl font-bold text-gray-900 mt-0.5">Rs. {cumulativeFines}</div>
            <p className="text-[10px] text-gray-550 font-medium">Unpaid & paid aggregates</p>
          </div>
        </div>
      </div>

      {/* Navigation for report types */}
      <div className="flex border-b border-gray-200">
        {(['Overview', 'Availability', 'Issued', 'Fines', 'Email Logs'] as const).map((tab) => (
          <button
            key={tab}
            id={`report-tab-btn-${tab.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => setActiveReportTab(tab)}
            className={`py-2.5 px-4 font-semibold text-xs uppercase tracking-wider -mb-px transition-colors cursor-pointer border-b-2 ${
              activeReportTab === tab
                ? 'border-indigo-600 text-indigo-700 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab === 'Overview' ? 'Analytics Visualizer' : tab === 'Email Logs' ? 'Email Alerts Sentinel' : `${tab} Report`}
          </button>
        ))}
      </div>

      {/* Render Dynamic Reports content */}
      <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs">
        {/* OVERVIEW MODULE: Visual graphs via dynamic SVGs */}
        {activeReportTab === 'Overview' && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Box: Category Distribution Chart */}
            <div className="border border-gray-150 rounded-xl p-5 bg-gray-50/50">
              <h3 className="font-bold text-gray-800 text-sm mb-4 flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-indigo-600" /> Catalog Category Volumes Distribution
              </h3>

              {categoryList.length > 0 ? (
                <div className="space-y-4 pt-1">
                  {categoryList.map((cat) => {
                    const ratio = Math.round((cat.total / totalBookCount) * 100);
                    const shelfRatio = Math.round((cat.avail / cat.total) * 100);
                    return (
                      <div key={cat.name} id={`report-category-row-${cat.name.toLowerCase().replace(/\s+/g, '-')}`} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-gray-750">{cat.name}</span>
                          <span className="font-mono font-medium text-gray-500">
                            {cat.avail}/{cat.total} Shelf Copies ({ratio}%)
                          </span>
                        </div>
                        {/* Progress bar container */}
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden flex">
                          <div
                            style={{ width: `${shelfRatio}%` }}
                            className="bg-emerald-500 h-full transition-all duration-300"
                            title="On shelf copy ratio"
                          />
                          <div
                            style={{ width: `${100 - shelfRatio}%` }}
                            className="bg-indigo-300 h-full transition-all duration-300"
                            title="Issued copy ratio"
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex gap-4 items-center text-[10px] font-bold pt-3 uppercase justify-center border-t border-gray-200 text-gray-400">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm" /> Available on shelf</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-indigo-300 rounded-sm" /> Issued Checkout</span>
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-xs text-center py-10">No categories mapped yet.</p>
              )}
            </div>

            {/* Right Box: Dynamic Availability Ratio Indicator */}
            <div className="border border-gray-150 rounded-xl p-5 flex flex-col items-center justify-center text-center bg-gray-50/50">
              <h3 className="font-bold text-gray-800 text-sm mb-5 self-start flex items-center gap-1.5">
                <PieIcon className="w-4 h-4 text-emerald-600" /> Global Book Availability Index
              </h3>

              {/* Custom SVG Circular Progress chart */}
              <div className="relative w-40 h-40 flex items-center justify-center mb-4">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="8"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * availPercent) / 100}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-gray-900 font-mono">{availPercent}%</span>
                  <span className="text-[10px] font-bold tracking-widest text-emerald-700 uppercase mt-0.5">Available</span>
                </div>
              </div>

              <div className="text-xs text-gray-650 max-w-sm mt-1 leading-relaxed">
                <p className="font-semibold text-gray-800">
                  Outstanding: {totalIssuedCount} out of {totalBookCount} volumes currently checked out.
                </p>
                <p className="text-[11px] text-gray-500 mt-1">
                  Average inventory checkout turn-around remains highly responsive. Out of stock titles require prompt returns.
                </p>
              </div>
            </div>
          </div>

          {/* Fine Trends Recharts Dashboard Card */}
          <div className="border border-gray-150 rounded-xl p-5 bg-gray-50/30 flex flex-col space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-gray-155">
              <div className="text-left">
                <h3 className="font-extrabold text-gray-800 text-sm flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-600" /> Fine Trends & Accrual Velocity (Last 30 Days)
                </h3>
                <p className="text-[11px] text-gray-500">
                  Interactive temporal view comparing simulated fine accumulations (based on system date: <strong>{activeSystemDate}</strong>)
                </p>
              </div>

              {/* Toggle controls */}
              <div className="flex bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-[10px] font-bold shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => setFineChartMode('incremental')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    fineChartMode === 'incremental'
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  New Daily Accruals
                </button>
                <button
                  type="button"
                  onClick={() => setFineChartMode('cumulative')}
                  className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                    fineChartMode === 'cumulative'
                      ? 'bg-white text-rose-700 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Cumulative Outstanding
                </button>
              </div>
            </div>

            {/* Recharts Bar Chart Area */}
            <div className="w-full h-[260px] pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={fineHistoryData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" strokeOpacity={0.5} />
                  <XAxis
                    dataKey="label"
                    fontSize={9}
                    tickLine={false}
                    axisLine={false}
                    stroke="#888888"
                  />
                  <YAxis
                    fontSize={9}
                    tickLine={false}
                    axisLine={false}
                    stroke="#888888"
                    tickFormatter={(value) => `Rs. ${value}`}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(79, 70, 229, 0.04)' }}
                    contentStyle={{
                      background: '#1e1b4b',
                      borderRadius: '0.75rem',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                      padding: '10px 14px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    }}
                    labelClassName="font-mono text-indigo-300 font-bold"
                  />
                  <Bar
                    dataKey={fineChartMode === 'incremental' ? 'incremental' : 'cumulative'}
                    name={fineChartMode === 'incremental' ? 'New Fines Accrued' : 'Cumulative Pool'}
                    fill={fineChartMode === 'incremental' ? '#4f46e5' : '#e11d48'}
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Statistical Bento-pills */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              {fineChartMode === 'incremental' ? (
                <>
                  <div className="p-3 bg-white rounded-xl border border-gray-150 text-left">
                    <span className="text-[9px] uppercase font-black tracking-widest text-gray-400">Selected Interval Accruals</span>
                    <p className="text-base font-extrabold text-indigo-750 font-mono mt-0.5">Rs. {totalIncrementalAllDays}</p>
                    <p className="text-[10px] text-gray-500 mt-1">Total new overdue charges accumulated during the last 30 days</p>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-gray-150 text-left">
                    <span className="text-[9px] uppercase font-black tracking-widest text-gray-400">Peak Overdue Day Accrual</span>
                    <p className="text-base font-extrabold text-indigo-750 font-mono mt-0.5">Rs. {peakIncremental}</p>
                    <p className="text-[10px] text-gray-400 mt-1">Maximum single-day penalties added to circulation ledger</p>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-gray-150 text-left">
                    <span className="text-[9px] uppercase font-black tracking-widest text-gray-400">Active Accrual Status</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-base font-extrabold text-indigo-750 font-mono">Rs. {fineHistoryData[29].incremental}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                        fineHistoryData[29].incremental > 0 ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-800'
                      }`}>
                        {fineHistoryData[29].incremental > 0 ? '⚠️ Overdues Tick' : '✅ Standard status'}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">Current daily accrual speed based on active overdue checkouts</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 bg-white rounded-xl border border-gray-150 text-left">
                    <span className="text-[9px] uppercase font-black tracking-widest text-gray-400">Current Outstanding Pool</span>
                    <p className="text-base font-extrabold text-rose-750 font-mono mt-0.5">Rs. {cumulativeFines}</p>
                    <p className="text-[10px] text-gray-500 mt-1">Current total accumulated library dues from active and historical issues</p>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-gray-150 text-left">
                    <span className="text-[9px] uppercase font-black tracking-widest text-gray-400">30-Day Ledger Peak</span>
                    <p className="text-base font-extrabold text-rose-750 font-mono mt-0.5">Rs. {peakCumulative}</p>
                    <p className="text-[10px] text-gray-405 mt-1">Highest outstanding total fine liabilities reached in the past 30 days</p>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-gray-150 text-left">
                    <span className="text-[9px] uppercase font-black tracking-widest text-gray-400">Accumulation Coefficient</span>
                    <p className="text-base font-extrabold text-rose-750 font-mono mt-0.5">
                      {cumulativeFines > 0 ? `${(cumulativeFines / Math.max(1, totalBookCount)).toFixed(1)} Rs/vol` : 'Rs. 0'}
                    </p>
                    <p className="text-[10px] text-gray-455 mt-1">Average administrative liability spread across catalog capacity</p>
                  </div>
                </>
              )}
            </div>
          </div>
          </div>
        )}

        {/* BOOK AVAILABILITY STATUS REPORT */}
        {activeReportTab === 'Availability' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-between items-center border-b border-gray-150 pb-3">
              <h3 className="font-bold text-gray-900 text-sm">Full Catalog Availability Sheet</h3>
              <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded">
                Available Titles Count: {books.filter(b => b.availableCount > 0).length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-650 border-collapse">
                <thead className="bg-gray-50 border-b border-gray-150 text-xs uppercase font-semibold text-gray-400">
                  <tr>
                    <th scope="col" className="px-4 py-3">Book ID</th>
                    <th scope="col" className="px-4 py-3">Volume Title</th>
                    <th scope="col" className="px-4 py-3">Publisher Details</th>
                    <th scope="col" className="px-4 py-3 text-center">Shelf Availability Ratio</th>
                    <th scope="col" className="px-4 py-3 text-right">Operational Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-150">
                  {books.map((book) => {
                    const shelfRatio = book.quantity > 0 ? (book.availableCount / book.quantity) : 0;
                    const stylePercent = Math.round(shelfRatio * 100);
                    return (
                      <tr key={book.id} className="hover:bg-gray-50/50">
                        <td className="px-4 py-3 font-mono font-bold text-xs text-indigo-700">{book.id}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-gray-900 leading-snug">{book.name}</div>
                          <div className="text-xs text-xs text-gray-550 mt-0.5">By {book.author}</div>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{book.publisher}</td>
                        <td className="px-4 py-3 align-middle">
                          <div className="flex items-center gap-2.5">
                            <div className="w-24 bg-gray-200 h-2 rounded-full overflow-hidden shrink-0">
                              <div
                                style={{ width: `${stylePercent}%` }}
                                className={`h-full ${stylePercent > 50 ? 'bg-emerald-500' : stylePercent > 0 ? 'bg-amber-400' : 'bg-rose-500'}`}
                              />
                            </div>
                            <span className="font-mono text-xs font-semibold text-gray-700">
                              {book.availableCount} of {book.quantity} ({stylePercent}%)
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right align-middle">
                          <span
                            className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full border ${
                              book.availableCount > 0
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-150'
                                : 'bg-rose-50 text-rose-800 border-rose-150'
                            }`}
                          >
                            {book.availableCount > 0 ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ISSUED BOOK REPORT */}
        {activeReportTab === 'Issued' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-between items-center border-b border-gray-150 pb-3">
              <h3 className="font-bold text-gray-950 text-sm">Issued & Outstanding Books Audit</h3>
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded">
                Active Circulated Copy Count: {issues.filter(i => i.status === 'Issued').length} Volume(s)
              </span>
            </div>

            {issues.filter(i => i.status === 'Issued').length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-650 border-collapse">
                  <thead className="bg-gray-50 border-b border-gray-150 text-xs uppercase font-semibold text-gray-400">
                    <tr>
                      <th scope="col" className="px-4 py-3">Book ID / Title</th>
                      <th scope="col" className="px-4 py-3">Checked Out By</th>
                      <th scope="col" className="px-4 py-3 text-center">Issue / Due Date</th>
                      <th scope="col" className="px-3 py-3 text-right">Fines Accrued</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150">
                    {issues
                      .filter((i) => i.status === 'Issued')
                      .map((val) => {
                        const book = books.find((b) => b.id === val.bookId);
                        const user = users.find((u) => u.id === val.userId);
                        return (
                          <tr key={val.id} className="hover:bg-gray-50/50">
                            <td className="px-4 py-3">
                              <span className="font-mono text-[10px] font-bold tracking-wider text-indigo-700 bg-indigo-50 border px-1.5 py-0.2 rounded shrink-0 mr-2">
                                {val.bookId}
                              </span>
                              <span className="font-semibold text-gray-900">{book?.name || 'Unknown Title'}</span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-medium text-gray-800">{user?.name || val.userId}</div>
                              <div className="text-[10px] text-gray-400 mt-0.5 font-mono">ID: {val.userId}</div>
                            </td>
                            <td className="px-4 py-3 text-center text-xs">
                              <div><span className="text-gray-400 font-medium">Issue Date:</span> <span className="font-mono">{val.issueDate}</span></div>
                              <div className="mt-0.5"><span className="text-gray-400 font-medium">Return Due:</span> <span className="font-mono font-bold text-indigo-900">{val.dueDate}</span></div>
                            </td>
                            <td className="px-3 py-3 text-right font-mono text-xs font-bold align-middle">
                              {val.fineAmount > 0 ? (
                                <span className="text-red-750 bg-red-50 px-2 py-0.5 rounded border border-red-150">
                                  Rs. {val.fineAmount}
                                </span>
                              ) : (
                                <span className="text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-150">
                                  Rs. 0
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400 text-xs text-center py-10">No books are currently issued out of stock.</p>
            )}
          </div>
        )}

        {/* FINE REPORTS */}
        {activeReportTab === 'Fines' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-between items-center border-b border-gray-150 pb-3">
              <h3 className="font-bold text-gray-950 text-sm">Fine & Penalties Sheet</h3>
              <span className="text-xs font-semibold text-red-800 bg-red-50 px-2.5 py-1 rounded">
                Outstanding Fine Registry Ratio: Rs. {issues.reduce((sum, item) => sum + item.fineAmount, 0)} Total
              </span>
            </div>

            {/* Fines table per Student */}
            <div>
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-indigo-600" /> Member Account Dues
              </h4>
              {memberFineList.length > 0 ? (
                <div className="overflow-x-auto border border-gray-150 rounded-xl">
                  <table className="w-full text-left text-sm text-gray-650 border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-150 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Member ID</th>
                        <th className="px-4 py-3">Name & Contact</th>
                        <th className="px-4 py-3 text-center">Active Volumes Issued</th>
                        <th className="px-4 py-3 text-right">Total Owed Dues</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-150">
                      {memberFineList.map((m) => (
                        <tr key={m.id} className="hover:bg-gray-55/70">
                          <td className="px-4 py-3 font-mono font-bold text-xs text-gray-700">{m.id}</td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-gray-900 leading-snug">{m.name}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">{m.contact}</div>
                          </td>
                          <td className="px-4 py-3 text-center text-xs font-semibold text-gray-700">{m.activeCount}</td>
                          <td className="px-4 py-3 text-right font-mono font-bold text-rose-700 text-xs shrink-0">
                            Rs. {m.totalFine}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-400 text-xs text-center py-6 bg-emerald-50/50 rounded-lg border border-dashed border-emerald-150 text-emerald-800 font-medium">
                  Excellent! Zero library fine balances are currently ledger-registered.
                </p>
              )}
            </div>

            {/* Historical Issue fines breakdown (with actual return dates or returned late fines) */}
            <div className="pt-2">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">Circulation Transactions History Log</h4>
              <div className="overflow-x-auto border border-gray-150 rounded-xl">
                <table className="w-full text-left text-sm text-gray-650 border-collapse">
                  <tbody className="divide-y divide-gray-150 text-xs">
                    {issues.map((item) => {
                      const bookObj = books.find(b => b.id === item.bookId);
                      const userObj = users.find(u => u.id === item.userId);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50/70 p-3">
                          <td className="px-4 py-2.5 font-mono text-gray-500 font-bold">{item.id}</td>
                          <td className="px-4 py-2.5">
                            <span className="font-bold text-gray-900">{bookObj?.name || 'Book'}</span>
                            <div className="text-[10px] text-gray-400 shrink-0">Issued to {userObj?.name || 'Member'}</div>
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="text-gray-500">Timeline:</span> {item.issueDate} to {item.returnDate || 'Present'}
                          </td>
                          <td className="px-4 py-2.5 shrink-0 text-right">
                            {item.status === 'Returned' ? (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded">Returned</span>
                            ) : (
                              <span className="px-2 py-0.5 bg-orange-100 text-orange-850 font-bold text-[10px] rounded">Active</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 font-mono font-bold text-right text-gray-800 shrink-0">
                            {item.fineAmount > 0 ? `Rs. ${item.fineAmount}` : 'Rs. 0'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* EMAIL SENTINEL NOTIFICATION SERVICE AUDIT */}
        {activeReportTab === 'Email Logs' && (
          <div className="space-y-4 animate-fade-in text-xs">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex gap-3 text-indigo-950 items-start">
              <Mail className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-indigo-900">How the Automatic Email Service Works:</p>
                <p className="text-[11px] text-indigo-850 mt-1 leading-relaxed">
                  The Athens Sentinel system scans outstanding circulations continuously. Every time the simulated library clock advances, the engine evaluates outstanding items:
                </p>
                <ul className="list-disc list-inside mt-1.5 space-y-1 text-[11px] text-indigo-805 font-medium">
                  <li><strong>⏰ Approaching Due Reminder:</strong> Autogenerated 0 to 3 days prior to the return due date.</li>
                  <li><strong>⚠️ Overdue warning Alert:</strong> Autogenerated immediately once the clock progresses beyond the due date.</li>
                  <li><strong>🔒 Anti-Spam protection:</strong> Logs are tracked using a deterministic token identifier to guarantee that exactly one notice is sent per member checkout event.</li>
                </ul>
              </div>
            </div>

            {emailLogs.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
                
                {/* Left Side: Index list (5 cols) */}
                <div className="lg:col-span-5 space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                  <div className="flex justify-between items-center pb-1">
                    <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Alert Logs ({emailLogs.length})</p>
                    <button
                      type="button"
                      onClick={() => {
                        saveEmailLogs([]);
                        setSelectedMail(null);
                      }}
                      className="text-[10px] text-rose-600 hover:text-rose-800 font-bold uppercase transition-colors hover:underline cursor-pointer"
                    >
                      Purge Logs History
                    </button>
                  </div>

                  <div className="space-y-2">
                    {emailLogs.map((log: EmailLog) => {
                      const isOverdue = log.subject.includes('OVERDUE');
                      const isSelected = selectedMail?.id === log.id;
                      return (
                        <div
                          key={log.id}
                          onClick={() => setSelectedMail(log)}
                          className={`p-3.5 border rounded-xl cursor-pointer text-left transition-all duration-150 relative overflow-hidden ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                              : 'bg-gray-50/50 border-gray-150 hover:bg-white hover:shadow-xs text-gray-750'
                          }`}
                        >
                          <div className={`absolute top-0 bottom-0 left-0 w-1 ${isOverdue ? 'bg-rose-500' : 'bg-amber-400'}`} />
                          
                          <div className="flex justify-between items-start gap-2 pl-1">
                            <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : isOverdue
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}>
                              {isOverdue ? '⚠️ Overdue' : '⏰ Reminder'}
                            </span>
                            <span className={`font-mono text-[9px] ${isSelected ? 'text-indigo-250' : 'text-gray-450'}`}>
                              {log.sentDate}
                            </span>
                          </div>

                          <h4 className="font-bold mt-2 truncate leading-tight pl-1 text-[13px]">
                            {log.bookTitle}
                          </h4>
                          <p className={`text-[11px] mt-0.5 truncate pl-1 ${isSelected ? 'text-indigo-150' : 'text-gray-500'}`}>
                            To: {log.recipientName} ({log.recipientEmail})
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Side: Letter Reader envelope detail (7 cols) */}
                <div className="lg:col-span-7">
                  {selectedMail ? (
                    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-xs animate-fade-in flex flex-col h-full min-h-[400px]">
                      {/* Email Toolbar Header */}
                      <div className="bg-gray-55 p-4 border-b border-gray-155 space-y-2 text-left">
                        <div className="flex justify-between items-center text-gray-450 font-mono text-[10px]">
                          <span>SECURE TRANSACT SMTP RELAY</span>
                          <span>SENT-TIME: {selectedMail.sentDate}</span>
                        </div>
                        <h3 className="text-sm font-extrabold text-gray-900">{selectedMail.subject}</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 pt-1.5 border-t border-gray-200/60 text-[11px]">
                          <div>
                            <span className="text-gray-400 font-medium">Recipient Address:</span>
                            <span className="text-indigo-950 font-bold ml-1">{selectedMail.recipientEmail}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium font-medium">Patron Name:</span>
                            <span className="text-gray-800 font-bold ml-1">{selectedMail.recipientName}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium">Book Volume:</span>
                            <span className="text-gray-800 font-semibold ml-1 italic">"{selectedMail.bookTitle}"</span>
                          </div>
                          <div>
                            <span className="text-gray-400 font-medium">Due Date Flag:</span>
                            <span className="text-red-750 font-mono font-bold ml-1">{selectedMail.dueDate}</span>
                          </div>
                        </div>
                      </div>

                      {/* Message Content envelope representation */}
                      <div className="p-6 text-left flex-1 bg-gray-50/20 font-mono text-xs text-gray-800 leading-relaxed max-w-none whitespace-pre-line border-b border-gray-100">
                        {selectedMail.body}
                      </div>

                      <div className="p-3 bg-gray-55 border-t border-gray-150 text-[10px] text-gray-400 text-center flex justify-center items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Signed by Cryptographic Library Key • Athens Network SMTP</span>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-dashed border-gray-200 rounded-xl bg-gray-55/70 p-12 text-center text-gray-400 flex flex-col items-center justify-center h-full min-h-[400px]">
                      <Mail className="w-12 h-12 text-gray-300 mb-4 animate-bounce" />
                      <p className="font-bold text-gray-600 text-sm">No Alert Selected</p>
                      <p className="text-xs text-gray-400 mt-1 max-w-xs">
                        Select any generated notification log from the list on the left to read its full administrative envelope payload.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="text-center py-16 border border-dashed border-gray-150 rounded-xl bg-gray-50/50 text-gray-400 text-sm">
                <Mail className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="font-bold text-gray-600">No Sent Alert Logs Registry</p>
                <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                  Advance the library simulated clock date in the header to trigger overdue checkouts! The automatic service will immediately log and transmit notifications here.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
