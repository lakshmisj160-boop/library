/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { DigitalMaterial } from '../types';
import { getDigitalMaterials, saveDigitalMaterials, getSystemDate } from '../data';
import { 
  FileText, 
  Download, 
  Share2, 
  UploadCloud, 
  Trash2, 
  Plus, 
  BookOpen, 
  Search, 
  Check, 
  X,
  AlertCircle
} from 'lucide-react';

interface DigitalLibraryProps {
  currentUserId: string;
  currentUserName: string;
  userRole: 'Admin' | 'Member';
}

export default function DigitalLibrary({ currentUserId, currentUserName, userRole }: DigitalLibraryProps) {
  const [materials, setMaterials] = useState<DigitalMaterial[]>([]);
  const [selectedType, setSelectedType] = useState<'All' | 'Note' | 'PDF' | 'E-Book'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Simulated File Upload State
  const [dragActive, setDragActive] = useState(false);
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  
  // Manual text entry inputs
  const [titleInput, setTitleInput] = useState('');
  const [authorInput, setAuthorInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Computer Science');
  const [typeInput, setTypeInput] = useState<'Note' | 'PDF' | 'E-Book'>('PDF');
  const [simulatedSizeInput, setSimulatedSizeInput] = useState('3.5 MB');

  const [notification, setNotification] = useState<{ text: string; success: boolean } | null>(null);

  useEffect(() => {
    setMaterials(getDigitalMaterials());
  }, []);

  const triggerNotification = (text: string, success = true) => {
    setNotification({ text, success });
    setTimeout(() => setNotification(null), 3000);
  };

  // Drag and Drop simulation
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      setFileToUpload(dropped);
      setTitleInput(dropped.name.split('.').slice(0, -1).join('.') || dropped.name);
      const sizeMB = (dropped.size / (1024 * 1024)).toFixed(1);
      setSimulatedSizeInput(`${sizeMB} MB`);
      
      // Auto-set category based on file suffix
      const ext = dropped.name.split('.').pop()?.toLowerCase();
      if (ext === 'pdf') {
        setTypeInput('PDF');
      } else if (ext === 'epub' || ext === 'mobi') {
        setTypeInput('E-Book');
      } else {
        setTypeInput('Note');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFileToUpload(selected);
      setTitleInput(selected.name.split('.').slice(0, -1).join('.') || selected.name);
      const sizeMB = (selected.size / (1024 * 1024)).toFixed(1);
      setSimulatedSizeInput(`${sizeMB} MB`);
      
      const ext = selected.name.split('.').pop()?.toLowerCase();
      if (ext === 'pdf') {
        setTypeInput('PDF');
      } else if (ext === 'epub' || ext === 'mobi') {
        setTypeInput('E-Book');
      } else {
        setTypeInput('Note');
      }
    }
  };

  // Create new material
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) {
      triggerNotification("Please fill in file title.", false);
      return;
    }

    const nextId = 'D_' + Date.now().toString().slice(-4);
    const mockName = fileToUpload ? fileToUpload.name : `${titleInput.toLowerCase().replace(/\s+/g, '_')}.${typeInput === 'PDF' ? 'pdf' : typeInput === 'E-Book' ? 'epub' : 'txt'}`;

    const newMaterial: DigitalMaterial = {
      id: nextId,
      title: titleInput.trim(),
      author: currentUserName || "Contributor",
      category: categoryInput,
      type: typeInput,
      fileSimulatedName: mockName,
      fileSimulatedSize: simulatedSizeInput,
      downloadCount: 0,
      sharedDate: getSystemDate()
    };

    const updated = [newMaterial, ...materials];
    setMaterials(updated);
    saveDigitalMaterials(updated);

    // Reset fields
    setTitleInput('');
    setAuthorInput('');
    setFileToUpload(null);
    triggerNotification("Successfully uploaded and shared digital resource!");
  };

  // Delete resource
  const handleDeleteResource = (id: string) => {
    const updated = materials.filter(m => m.id !== id);
    setMaterials(updated);
    saveDigitalMaterials(updated);
    triggerNotification("Resource removed from servers.");
  };

  // Simulate Download handler
  const handleDownloadSimulation = (item: DigitalMaterial) => {
    // Increment download counter
    const updated = materials.map(m => {
      if (m.id === item.id) {
        return { ...m, downloadCount: m.downloadCount + 1 };
      }
      return m;
    });
    setMaterials(updated);
    saveDigitalMaterials(updated);

    // Create a real mock download download of a text helper companion guide
    const element = document.createElement("a");
    const testContent = `Athens Library Management Suite -- Companion Guide
==================================================
Topic: ${item.title}
Author: ${item.author}
Category: ${item.category}
Shared Date: ${item.sharedDate}
Format: ${item.type}
Size: ${item.fileSimulatedSize}

Downloaded securely via user: ${currentUserName} (${currentUserId}) on ${getSystemDate()}

Enjoy reading your digital copy from the campus libraries!`;
    const file = new Blob([testContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = item.fileSimulatedName;
    document.body.appendChild(element);
    element.click();
    
    triggerNotification(`Downloading document copy "${item.fileSimulatedName}" (${item.fileSimulatedSize})`);
  };

  // Filtering materials
  const filteredMaterials = useMemo(() => {
    return materials.filter(item => {
      if (selectedType !== 'All' && item.type !== selectedType) {
        return false;
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [materials, selectedType, searchQuery]);

  return (
    <div className="space-y-6">
      
      {/* Visual Header */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-150 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-600" />
            Digital Notes & E-Books Repository
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Access, download, and share digitized library guides, peer notes, and electronic textbooks.
          </p>
        </div>
        <div className="bg-emerald-50 text-emerald-800 border border-emerald-150 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 self-start md:self-center">
          Active e-Shares: {materials.length} Guides
        </div>
      </div>

      {notification && (
        <div className={`p-3.5 rounded-xl text-xs font-bold shadow-xs flex items-center gap-2 animate-fade-in ${
          notification.success ? 'bg-emerald-50 border border-emerald-250 text-emerald-805' : 'bg-red-50 border border-red-250 text-red-800'
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{notification.text}</span>
        </div>
      )}

      {/* Grid Layout uploader vs downloads shelf */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* PDF Notes Upload Form - (5 COLS for admins or students to upload) */}
        <div className="lg:col-span-5 bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5 border-b border-gray-100 pb-2.5">
            <UploadCloud className="w-4 h-4 text-indigo-600" />
            Upload & Share Materials
          </h3>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            
            {/* Drag & drop simulated file upload canvas */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center text-center justify-center transition-all cursor-pointer relative ${
                dragActive 
                  ? 'border-indigo-600 bg-indigo-50/50' 
                  : fileToUpload 
                    ? 'border-emerald-550 bg-emerald-50/20' 
                    : 'border-gray-250 hover:bg-gray-50/50'
              }`}
            >
              <input 
                type="file" 
                id="digital-file-browser" 
                onChange={handleFileSelect} 
                accept=".pdf,.epub,.txt,.docx"
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
              />
              <UploadCloud className={`w-8 h-8 mb-2 ${fileToUpload ? 'text-emerald-500' : 'text-gray-400'}`} />
              
              {fileToUpload ? (
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-800 text-center truncate max-w-72">
                    {fileToUpload.name}
                  </p>
                  <p className="text-[10px] text-gray-500 font-mono font-bold">
                    File selected ({simulatedSizeInput})
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-700">Drag & Drop notes file here</p>
                  <p className="text-[10px] text-gray-400 font-medium">Any PDF, EPUB, TXT, DOCX supported • click to browse</p>
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block text-2xs uppercase tracking-widest text-gray-400 font-bold mb-1">
                Document/Notes Title Name
              </label>
              <input
                type="text"
                placeholder="e.g. Organic Chemistry Crash Syllabus"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                className="w-full text-xs p-2.2 border border-gray-200 bg-gray-50/60 rounded-lg focus:outline-hidden text-gray-750"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Type Category */}
              <div>
                <label className="block text-2xs uppercase tracking-widest text-gray-400 font-bold mb-1">
                  Material Type
                </label>
                <select
                  value={typeInput}
                  onChange={(e) => setTypeInput(e.target.value as any)}
                  className="w-full text-xs p-2 border border-gray-200 bg-gray-50/60 rounded-lg focus:outline-hidden"
                >
                  <option value="PDF">PDF Document</option>
                  <option value="E-Book">E-Book Companion</option>
                  <option value="Note">Lectures & Notes</option>
                </select>
              </div>

              {/* Subject Group */}
              <div>
                <label className="block text-2xs uppercase tracking-widest text-gray-400 font-bold mb-1">
                  Subject Category
                </label>
                <select
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  className="w-full text-xs p-2 border border-gray-200 bg-gray-50/60 rounded-lg focus:outline-hidden text-gray-700"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Science">Science & Maths</option>
                  <option value="Fiction">literature & Fiction</option>
                  <option value="General">General / Miscellaneous</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-1 text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Publish to Repository
            </button>
          </form>

          <div className="p-3 bg-amber-50/40 border border-amber-200/60 rounded-xl space-y-1.5 text-[11px] text-amber-900 leading-relaxed">
            <span className="font-extrabold text-[10px] uppercase text-amber-850">Regulatory Notice</span>
            <p className="font-medium">All uploaded items must preserve intellectual academic integrity. Simulated files generated will be downloadable by all campus accounts instantly in standard formats.</p>
          </div>
        </div>

        {/* Digital Downloads Catalog Panel - (7 COLS) */}
        <div className="lg:col-span-7 bg-white border border-gray-150 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-100 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              Shared Digital Library Catalog
            </h3>
            
            {/* Search Box */}
            <div className="relative max-w-full md:max-w-44">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Find shares..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1 bg-gray-50 text-xs border border-gray-200 rounded-md focus:outline-hidden text-gray-700 font-medium"
              />
            </div>
          </div>

          {/* Quick types tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'PDF', 'E-Book', 'Note'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  selectedType === type
                    ? 'bg-indigo-650 text-white font-bold'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-500'
                }`}
              >
                {type === 'All' ? 'All Formats' : type}s
              </button>
            ))}
          </div>

          {/* Materials List */}
          <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredMaterials.length > 0 ? (
              filteredMaterials.map((item) => (
                <div 
                  key={item.id}
                  id={`e-material-card-${item.id}`}
                  className="p-4 border border-gray-150 rounded-xl hover:bg-gray-50/50 hover:shadow-xs transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden group"
                >
                  <div className="flex gap-3">
                    {/* Visual icon badge */}
                    <div className={`p-2.5 rounded-lg flex items-center justify-center shrink-0 ${
                      item.type === 'PDF' 
                        ? 'bg-rose-50 text-rose-700 border border-rose-150/40' 
                        : item.type === 'E-Book' 
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-150/40' 
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-150/40'
                    }`}>
                      <FileText className="w-5 h-5" />
                    </div>
                    
                    <div className="space-y-1 truncate-text max-w-full sm:max-w-[280px]">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-black uppercase tracking-wider font-mono ${
                          item.type === 'PDF' ? 'text-rose-600' : item.type === 'E-Book' ? 'text-indigo-600' : 'text-emerald-600'
                        }`}>
                          {item.type}
                        </span>
                        <span className="text-gray-400 font-semibold text-[9px] font-mono leading-none">{item.fileSimulatedSize}</span>
                        <span className="text-[9px] text-gray-400 font-serif font-medium truncate">/ {item.category}</span>
                      </div>
                      <h4 className="font-bold text-gray-950 text-xs sm:text-sm group-hover:text-indigo-600 transition-colors leading-snug truncate">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 font-medium">Contributed by {item.author}  •  {item.sharedDate}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                    <span className="text-[10px] font-bold text-gray-400 font-mono">
                      {item.downloadCount} dl
                    </span>
                    
                    <button
                      onClick={() => handleDownloadSimulation(item)}
                      className="px-3 py-1.6 bg-gray-50 hover:bg-indigo-50 border border-gray-200 text-gray-700 hover:text-indigo-700 hover:border-indigo-300 rounded-lg text-xs font-bold transition-all inline-flex items-center gap-1 cursor-pointer"
                      title="Download material copy"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>

                    {/* Delete Resource (Staff/Admin ONLY) */}
                    {userRole === 'Admin' && (
                      <button
                        onClick={() => handleDeleteResource(item.id)}
                        className="p-1 px-1.8 bg-red-50 hover:bg-red-500 border border-red-200 text-red-700 hover:text-white rounded-lg transition-colors cursor-pointer"
                        title="Delete shared item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-400 text-xs font-medium">No shared documents matched your filter options.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
