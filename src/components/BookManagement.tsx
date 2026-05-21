/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useId } from 'react';
import { Book, IssueRecord } from '../types';
import { Plus, Edit3, Trash2, X, AlertCircle, Save, BookOpen, Layers } from 'lucide-react';

interface BookManagementProps {
  books: Book[];
  issues: IssueRecord[];
  onAddBook: (book: Book) => void;
  onUpdateBook: (book: Book) => void;
  onDeleteBook: (id: string) => void;
}

export default function BookManagement({ books, issues, onAddBook, onUpdateBook, onDeleteBook }: BookManagementProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  
  // Form States
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [category, setCategory] = useState('Fiction');
  const [quantity, setQuantity] = useState(1);
  const [availableCount, setAvailableCount] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  
  // form element IDs
  const idInputId = useId();
  const nameInputId = useId();
  const authorInputId = useId();
  const publisherInputId = useId();
  const categoryInputId = useId();
  const quantityInputId = useId();
  const availableInputId = useId();

  // Categories list
  const presetCategories = [
    'Programming',
    'Story',
    'Comics',
    'Other New Books',
    'Fiction',
    'Computer Science',
    'Science',
    'Mathematics',
    'Philosophy',
    'History',
    'Biography'
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Validations
    if (!id.trim() || !name.trim() || !author.trim() || !publisher.trim() || !category.trim()) {
      setErrorMsg('All fields are required.');
      return;
    }

    const trimmedId = id.trim().toUpperCase();
    
    // Check duplication of Book ID
    if (books.some(b => b.id === trimmedId)) {
      setErrorMsg(`A book with Book ID "${trimmedId}" already exists! Book IDs must be unique.`);
      return;
    }

    if (quantity < 1) {
      setErrorMsg('Quantity must be at least 1.');
      return;
    }

    if (availableCount < 0) {
      setErrorMsg('Available count cannot be negative.');
      return;
    }

    if (availableCount > quantity) {
      setErrorMsg('Available copies cannot exceed total quantity.');
      return;
    }

    const newBook: Book = {
      id: trimmedId,
      name: name.trim(),
      author: author.trim(),
      publisher: publisher.trim(),
      category: category.trim(),
      quantity: quantity,
      availableCount: availableCount,
      status: availableCount > 0 ? 'Available' : 'Out of Stock'
    };

    onAddBook(newBook);
    resetForm();
  };

  const handleStartEdit = (book: Book) => {
    setEditingBookId(book.id);
    setId(book.id);
    setName(book.name);
    setAuthor(book.author);
    setPublisher(book.publisher);
    setCategory(book.category);
    setQuantity(book.quantity);
    setAvailableCount(book.availableCount);
    setErrorMsg('');
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !author.trim() || !publisher.trim() || !category.trim()) {
      setErrorMsg('All fields are required.');
      return;
    }

    const originalBook = books.find(b => b.id === editingBookId);
    if (!originalBook) return;

    if (availableCount < 0) {
      setErrorMsg('Available count cannot be negative.');
      return;
    }

    if (availableCount > quantity) {
      setErrorMsg('Available copies cannot exceed total quantity.');
      return;
    }

    const updatedBook: Book = {
      ...originalBook,
      name: name.trim(),
      author: author.trim(),
      publisher: publisher.trim(),
      category: category.trim(),
      quantity: quantity,
      availableCount: availableCount,
      status: availableCount > 0 ? 'Available' : 'Out of Stock'
    };

    onUpdateBook(updatedBook);
    resetForm();
  };

  const handleDelete = (bookId: string) => {
    setErrorMsg('');
    // Check if any copy is currently issued out
    const activeIssues = issues.filter(issue => issue.bookId === bookId && issue.status === 'Issued');
    if (activeIssues.length > 0) {
      setErrorMsg(`Cannot delete this book (ID: ${bookId}). It has ${activeIssues.length} active issued record(s). Check them in first.`);
      return;
    }

    if (confirm(`Are you sure you want to delete book ID ${bookId}?`)) {
      onDeleteBook(bookId);
    }
  };

  const resetForm = () => {
    setIsAdding(false);
    setEditingBookId(null);
    setId('');
    setName('');
    setAuthor('');
    setPublisher('');
    setCategory('Fiction');
    setQuantity(1);
    setAvailableCount(1);
    setErrorMsg('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Book Inventory Management
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Create, modify and catalog records of books within the library
          </p>
        </div>
        {!isAdding && !editingBookId && (
          <button
            id="open-add-book-form-btn"
            onClick={() => { resetForm(); setIsAdding(true); }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" /> Add New Book Record
          </button>
        )}
      </div>

      {/* Error Message banner */}
      {errorMsg && (
        <div id="book-management-error-banner" className="flex items-start gap-2.5 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold text-rose-900">Operation Error:</span> {errorMsg}
          </div>
          <button id="close-book-error-btn" onClick={() => setErrorMsg('')} className="text-rose-600 hover:text-rose-800 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Add / Edit Form Block */}
      {(isAdding || editingBookId) && (
        <form
          id="book-form"
          onSubmit={editingBookId ? handleUpdate : handleCreate}
          className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 border border-indigo-200/50 rounded-xl p-6 shadow-xs animate-fade-in"
        >
          <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
            <h3 className="font-medium text-gray-950 flex items-center gap-1.5 text-base">
              <Layers className="w-4 h-4 text-indigo-500" />
              {editingBookId ? `Edit Book Details (${editingBookId})` : 'Register a New Book'}
            </h3>
            <button
              id="cancel-book-form-btn"
              type="button"
              onClick={resetForm}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!editingBookId && (
            <div id="quick-autofill-shelf" className="mb-5 p-3 bg-white/70 border border-indigo-100 rounded-lg space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800 block">🚀 Click to Quick-Autofill Examples & Details:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setId('B015');
                    setName('React Design Patterns and Best Practices');
                    setAuthor('Carlos Santana');
                    setPublisher('Packt Publishing');
                    setCategory('Programming');
                    setQuantity(4);
                    setAvailableCount(4);
                  }}
                  className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md text-xs font-bold text-indigo-900 transition-all cursor-pointer flex items-center gap-1"
                >
                  💻 Programming Example
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setId('B020');
                    setName('The Midnight Library');
                    setAuthor('Matt Haig');
                    setPublisher('Viking Books');
                    setCategory('Story');
                    setQuantity(5);
                    setAvailableCount(5);
                  }}
                  className="px-2.5 py-1.5 bg-pink-50 hover:bg-pink-100 border border-pink-200 rounded-md text-xs font-bold text-pink-900 transition-all cursor-pointer flex items-center gap-1"
                >
                  📖 Story/Novel Example
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setId('B030');
                    setName('Batman: Year One');
                    setAuthor('Frank Miller');
                    setPublisher('DC Comics');
                    setCategory('Comics');
                    setQuantity(3);
                    setAvailableCount(3);
                  }}
                  className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-md text-xs font-bold text-purple-900 transition-all cursor-pointer flex items-center gap-1"
                >
                  🦸 Comics Example
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setId('B040');
                    setName('Organic Chemistry Crash Syllabus');
                    setAuthor('Prof. David Miller');
                    setPublisher('Academic Press');
                    setCategory('Science');
                    setQuantity(5);
                    setAvailableCount(5);
                  }}
                  className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-md text-xs font-bold text-amber-900 transition-all cursor-pointer flex items-center gap-1"
                >
                  🧪 Science/Syllabus Example
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Book ID */}
            <div>
              <label htmlFor={idInputId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Book ID <span className="text-red-500">*</span>
              </label>
              <input
                id={idInputId}
                type="text"
                disabled={!!editingBookId}
                placeholder="E.g. B101"
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg disabled:opacity-60 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Book Name */}
            <div>
              <label htmlFor={nameInputId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Book Title <span className="text-red-500">*</span>
              </label>
              <input
                id={nameInputId}
                type="text"
                placeholder="E.g. Code Complete"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Author */}
            <div>
              <label htmlFor={authorInputId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Author Name <span className="text-red-500">*</span>
              </label>
              <input
                id={authorInputId}
                type="text"
                placeholder="E.g. Steve McConnell"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Publisher */}
            <div>
              <label htmlFor={publisherInputId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Publisher <span className="text-red-500">*</span>
              </label>
              <input
                id={publisherInputId}
                type="text"
                placeholder="E.g. Microsoft Press"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor={categoryInputId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id={categoryInputId}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                {presetCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <label htmlFor={quantityInputId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Total Quantity Count <span className="text-red-500">*</span>
              </label>
              <input
                id={quantityInputId}
                type="number"
                min="1"
                placeholder="E.g. 5"
                value={quantity}
                onChange={(e) => {
                  const val = Math.max(1, parseInt(e.target.value) || 0);
                  setQuantity(val);
                  // Auto-sync availableCount with total quantity if registering new book to be helpful
                  if (!editingBookId) {
                    setAvailableCount(val);
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Available Copies */}
            <div>
              <label htmlFor={availableInputId} className="block text-xs font-semibold text-gray-700 mb-1.5">
                Available Copies (On Shelf) <span className="text-red-500">*</span>
              </label>
              <input
                id={availableInputId}
                type="number"
                min="0"
                max={quantity}
                placeholder="E.g. 3"
                value={availableCount}
                onChange={(e) => setAvailableCount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <p className="text-[10px] text-gray-500 mt-1 font-medium">
                Must be greater than or equal to 0 and cannot exceed the total quantity ({quantity}).
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 border-t border-gray-200 pt-4">
            <button
              id="discard-book-values-btn"
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-150 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="submit-book-record-btn"
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer shadow-sm transition-colors"
            >
              <Save className="w-4 h-4" />
              {editingBookId ? 'Save Changes' : 'Register Book'}
            </button>
          </div>
        </form>
      )}

      {/* Inventory Table List */}
      <div className="bg-white border border-gray-150 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-gray-600">
            <thead className="bg-gray-55/75 font-semibold text-gray-750 border-b border-gray-150 text-xs uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-5 py-3.5">Book ID</th>
                <th scope="col" className="px-5 py-3.5">Book Title & Author</th>
                <th scope="col" className="px-5 py-3.5">Publisher</th>
                <th scope="col" className="px-5 py-3.5">Category</th>
                <th scope="col" className="px-5 py-3.5 text-center">In Stock</th>
                <th scope="col" className="px-5 py-3.5 text-center">On Shelf</th>
                <th scope="col" className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150">
              {books.map((book) => {
                const checkedOutCount = book.quantity - book.availableCount;
                return (
                  <tr key={book.id} className="hover:bg-gray-50/55 transition-colors">
                    {/* Book ID */}
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50/70 border border-indigo-150 px-2 py-0.5 rounded">
                        {book.id}
                      </span>
                    </td>
                    {/* Book Title / Author */}
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-gray-950 leading-tight">{book.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">By {book.author}</div>
                    </td>
                    {/* Publisher */}
                    <td className="px-5 py-3.5 text-gray-700">{book.publisher}</td>
                    {/* Category */}
                    <td className="px-5 py-3.5">
                      <span className="inline-flex px-2 py-0.5 text-xs font-medium text-purple-700 bg-purple-50 rounded-full border border-purple-100">
                        {book.category}
                      </span>
                    </td>
                    {/* Quantity */}
                    <td className="px-5 py-3.5 text-center font-medium text-gray-800">
                      {book.quantity}
                    </td>
                    {/* Available on shelf */}
                    <td className="px-5 py-3.5 text-center">
                      <span
                        className={`inline-flex items-center justify-center font-bold px-2 py-0.5 text-xs rounded-lg ${
                          book.availableCount > 0
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-150'
                            : 'bg-rose-50 text-rose-800 border border-rose-150'
                        }`}
                      >
                        {book.availableCount} {book.availableCount <= 0 && '(No Copies)'}
                      </span>
                      {checkedOutCount > 0 && (
                        <div className="text-[10px] text-orange-600 font-medium mt-1">
                          {checkedOutCount} Issued Out
                        </div>
                      )}
                    </td>
                    {/* Action buttons */}
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          id={`edit-book-btn-${book.id}`}
                          onClick={() => handleStartEdit(book)}
                          className="p-1.5 text-gray-500 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 border border-gray-150 hover:border-indigo-150 rounded-lg cursor-pointer transition-colors"
                          title="Edit Book Details"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          id={`delete-book-btn-${book.id}`}
                          onClick={() => handleDelete(book.id)}
                          className="p-1.5 text-gray-500 hover:text-rose-600 bg-gray-50 hover:bg-rose-50 border border-gray-150 hover:border-rose-150 rounded-lg cursor-pointer transition-colors"
                          title="Delete Book"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
