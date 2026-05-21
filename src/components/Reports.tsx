/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { useState } from 'react';
import { Book, IssueRecord } from '../types';
import { FileText, Award, DollarSign, Layers, CheckCircle, HelpCircle, User, PieChart as PieIcon, BarChart2 } from 'lucide-react';

interface ReportsProps {
  books: Book[];
  users: Array<{ id: string; username: string; name: string; contact: string; role: string }>;
  issues: IssueRecord[];
}

export default function Reports({ books, users, issues }: ReportsProps) {
  const [activeReportTab, setActiveReportTab] = useState<'Overview' | 'Availability' | 'Issued' | 'Fines'>('Overview');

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          Library Analytics & Reports Management
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          View real-time audits of book availability, active circulations, and financial fine listings
        </p>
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
        {(['Overview', 'Availability', 'Issued', 'Fines'] as const).map((tab) => (
          <button
            key={tab}
            id={`report-tab-btn-${tab.toLowerCase()}`}
            onClick={() => setActiveReportTab(tab)}
            className={`py-2.5 px-4 font-semibold text-xs uppercase tracking-wider -mb-px transition-colors cursor-pointer border-b-2 ${
              activeReportTab === tab
                ? 'border-indigo-600 text-indigo-700 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab === 'Overview' ? 'Analytics Visualizer' : `${tab} Report`}
          </button>
        ))}
      </div>

      {/* Render Dynamic Reports content */}
      <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-xs">
        {/* OVERVIEW MODULE: Visual graphs via dynamic SVGs */}
        {activeReportTab === 'Overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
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
      </div>
    </div>
  );
}
