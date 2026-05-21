/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useId, useMemo } from 'react';
import { Book } from '../types';
import { Search, BookOpen, Layers, User as UserIcon, Tag, Database, CheckCircle, XCircle } from 'lucide-react';

interface BookSearchProps {
  books: Book[];
}

export default function BookSearch({ books }: BookSearchProps) {
  const [query, setQuery] = useState('');
  const [searchField, setSearchField] = useState<'All' | 'ID' | 'Name' | 'Author' | 'Category'>('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | 'Available' | 'Out of Stock'>('All');

  const searchInputId = useId();
  const searchFilterId = useId();
  const availabilityFilterId = useId();

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = new Set(books.map((b) => b.category));
    return ['All', ...Array.from(cats)];
  }, [books]);

  // Filter books
  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      // Category Filter
      if (selectedCategory !== 'All' && book.category !== selectedCategory) {
        return false;
      }

      // Availability Filter
      if (availabilityFilter === 'Available' && book.availableCount <= 0) {
        return false;
      }
      if (availabilityFilter === 'Out of Stock' && book.availableCount > 0) {
        return false;
      }

      // Text search query
      if (!query.trim()) {
        return true;
      }

      const q = query.toLowerCase();
      const idMatch = book.id.toLowerCase().includes(q);
      const nameMatch = book.name.toLowerCase().includes(q);
      const authorMatch = book.author.toLowerCase().includes(q);
      const categoryMatch = book.category.toLowerCase().includes(q);

      if (searchField === 'ID') return idMatch;
      if (searchField === 'Name') return nameMatch;
      if (searchField === 'Author') return authorMatch;
      if (searchField === 'Category') return categoryMatch;

      // 'All' field match
      return idMatch || nameMatch || authorMatch || categoryMatch;
    });
  }, [books, query, searchField, selectedCategory, availabilityFilter]);

  return (
    <div className="bg-white rounded-xl shadow-xs border border-gray-100 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-gray-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Book Search Catalog
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Search available library books and check live shelf status
          </p>
        </div>
        <div className="bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100 flex items-center gap-1.5 self-start md:self-center">
          <Database className="w-4 h-4 text-indigo-600" />
          <span className="text-xs text-indigo-800 font-medium">
            Total Inventory: {books.reduce((acc, b) => acc + b.quantity, 0)} Items ({books.length} Unique Titles)
          </span>
        </div>
      </div>

      {/* Control Panel */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
        {/* Search text input */}
        <div className="md:col-span-4 relative">
          <label htmlFor={searchInputId} className="sr-only">Search query</label>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-4 h-4 text-gray-400" />
          </div>
          <input
            id={searchInputId}
            type="text"
            placeholder="Search books..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Filter field select */}
        <div className="md:col-span-3">
          <label htmlFor={searchFilterId} className="sr-only">Filter field</label>
          <select
            id={searchFilterId}
            value={searchField}
            onChange={(e) => setSearchField(e.target.value as any)}
            className="w-full py-2 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="All">Search by: All Fields</option>
            <option value="ID">Search by: Book ID</option>
            <option value="Name">Search by: Book Name</option>
            <option value="Author">Search by: Author</option>
            <option value="Category">Search by: Category</option>
          </select>
        </div>

        {/* Availability Filter */}
        <div className="md:col-span-3">
          <label htmlFor={availabilityFilterId} className="sr-only">Availability filter</label>
          <select
            id={availabilityFilterId}
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as any)}
            className="w-full py-2 px-3 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="All">All Availabilities</option>
            <option value="Available">Available on shelf</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Category filters pills */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-2">Category:</span>
        {categories.map((cat) => (
          <button
            key={cat}
            id={`category-pill-${cat.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results grid */}
      {filteredBooks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBooks.map((book) => {
            const isAvail = book.availableCount > 0;
            return (
              <div
                key={book.id}
                id={`book-card-${book.id}`}
                className="group border border-gray-150 rounded-xl p-4 bg-gray-50/50 hover:bg-white hover:border-gray-200 hover:shadow-md transition-all duration-200 relative overflow-hidden"
              >
                {/* Visual Accent */}
                <div className={`absolute top-0 left-0 w-1.5 h-full ${isAvail ? 'bg-emerald-500' : 'bg-rose-500'}`} />

                <div className="pl-2">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-mono text-[10px] font-bold tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-150">
                      {book.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isAvail
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isAvail ? (
                        <>
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          {book.availableCount} of {book.quantity} Available
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-rose-600" />
                          Out of Stock
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="font-semibold text-gray-900 leading-snug group-hover:text-indigo-600 transition-colors">
                    {book.name}
                  </h3>

                  <div className="mt-2 space-y-1.5 text-xs text-gray-600">
                    <div className="flex items-center gap-1.5">
                      <UserIcon className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">By <span className="font-medium text-gray-750">{book.author}</span></span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="text-gray-500">Publisher:</span>
                      <span className="truncate text-gray-700">{book.publisher}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="text-gray-500">Category:</span>
                      <span className="font-medium text-indigo-700">{book.category}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
          <p className="text-gray-500 text-sm font-medium">No books match your current filters.</p>
          <button
            id="reset-search-filters-btn"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
              setSearchField('All');
              setAvailabilityFilter('All');
            }}
            className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold mt-2 cursor-pointer transition-colors underline"
          >
            Reset Catalog Filters
          </button>
        </div>
      )}
    </div>
  );
}
