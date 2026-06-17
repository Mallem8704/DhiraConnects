// DHEERA Notes Library Page
// File: dheera/app/dashboard/notes/page.js

"use client";

import { useState, useEffect } from 'react';
import { 
  BookOpen, Search, Plus, Tag, ArrowDownToLine, Star, X, Check,
  Landmark, AlertCircle
} from 'lucide-react';
import { db } from '../../../lib/db';

export default function NotesLibrary() {
  const [currentUser, setCurrentUser] = useState(null);
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);

  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('');
  const [noteTags, setNoteTags] = useState('');
  const [noteFile, setNoteFile] = useState(null);
  const [noteCommunity, setNoteCommunity] = useState('');
  const [communities, setCommunities] = useState([]);
  const [uploadLoading, setUploadLoading] = useState(false);

  useEffect(() => {
    async function loadNotesData() {
      const user = await db.getCurrentUser();
      setCurrentUser(user);

      const notesList = await db.getNotes();
      setNotes(notesList);

      const commsList = await db.getCommunities();
      setCommunities(commsList);
    }
    loadNotesData();
  }, [showUploadModal]);

  const handleUploadNote = async (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteSubject.trim()) return;
    setUploadLoading(true);

    const tagsArray = noteTags.split(',').map(t => t.trim().toLowerCase()).filter(t => t !== '');

    const payload = {
      title: noteTitle,
      subject: noteSubject,
      file_url: "https://your-supabase.supabase.co/storage/v1/object/public/notes-bucket/notes/uploaded_doc.pdf",
      community_id: noteCommunity || null,
      tags: tagsArray
    };

    const newN = await db.uploadNote(payload);
    setUploadLoading(false);
    if (newN) {
      setShowUploadModal(false);
      setNoteTitle('');
      setNoteSubject('');
      setNoteTags('');
      setNoteCommunity('');
    }
  };

  const handleDownloadNote = (noteId) => {
    // Increment download count locally
    setNotes(notes.map(n => {
      if (n.id === noteId) {
        return { ...n, downloads_count: n.downloads_count + 1 };
      }
      return n;
    }));
  };

  // Extract all unique tags for filter hubs
  const allTags = Array.from(
    new Set(notes.flatMap(n => n.tags || []))
  );

  const filteredNotes = notes.filter(n => {
    const matchesSearch = 
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.subject.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTag = selectedTag ? n.tags.includes(selectedTag) : true;

    return matchesSearch && matchesTag;
  });

  return (
    <div className="flex-1 p-6 md:p-10 max-w-5xl w-full mx-auto space-y-8 text-left relative">
      
      {/* 1. Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1e293b] pb-6">
        <div>
          <h2 className="font-outfit font-bold text-3xl flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-[#2ec4b6]" /> Shared Library
          </h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            Access previous years' notes, test guides, and textbooks uploaded by verified seniors.
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="glow-button px-5 py-3 text-sm font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-xl flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" /> Upload Resource
        </button>
      </div>

      {/* 2. Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#94a3b8]">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search notes by title, code, or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-[#131926]/60 border border-[#1e293b] rounded-xl text-sm focus:outline-none focus:border-[#ff9f1c]"
          />
        </div>

        {/* Tags list */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          <button
            onClick={() => setSelectedTag(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              selectedTag === null
                ? 'border-[#2ec4b6] bg-[#2ec4b6]/10 text-[#2ec4b6]'
                : 'border-[#1e293b] bg-[#131926]/40 text-[#94a3b8]'
            }`}
          >
            All Tags
          </button>
          {allTags.map(tag => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                selectedTag === tag
                  ? 'border-[#2ec4b6] bg-[#2ec4b6]/10 text-[#2ec4b6]'
                  : 'border-[#1e293b] bg-[#131926]/40 text-[#94a3b8]'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredNotes.length === 0 ? (
          <div className="col-span-full p-12 rounded-2xl border border-[#1e293b] bg-[#131926]/20 text-center text-[#94a3b8]">
            <BookOpen className="w-12 h-12 stroke-[1.5] mx-auto mb-3 text-[#1e293b]" />
            <h4 className="font-semibold text-base mb-1">No Notes Found</h4>
            <p className="text-xs">Try clearing filters or search for another study topic.</p>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <div 
              key={note.id} 
              className="bg-[#131926] border border-[#1e293b] rounded-xl p-5 hover:border-[#2ec4b6]/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-4 mb-2">
                  <div>
                    <h4 className="font-outfit font-semibold text-lg text-[#f8fafc] leading-tight">
                      {note.title}
                    </h4>
                    <span className="text-xs text-[#2ec4b6] font-medium mt-1 inline-block">
                      {note.subject}
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-semibold text-[#ff9f1c] bg-[#ff9f1c]/10 border border-[#ff9f1c]/20 px-2 py-0.5 rounded">
                    <Star className="w-3 h-3 fill-[#ff9f1c]" /> 5.0
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-[#94a3b8] mb-4">
                  <span>Shared by: <span className="text-[#f8fafc]">{note.uploader_name}</span></span>
                  <span>•</span>
                  <span>{new Date(note.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>

              {/* Footer row */}
              <div className="flex items-center justify-between border-t border-[#1e293b] pt-4 mt-auto">
                <div className="flex flex-wrap gap-1">
                  {note.tags && note.tags.slice(0, 3).map(t => (
                    <span key={t} className="px-2 py-0.5 rounded bg-[#0b0f19] border border-[#1e293b] text-[9px] text-[#94a3b8]">
                      #{t}
                    </span>
                  ))}
                </div>

                <button 
                  onClick={() => handleDownloadNote(note.id)}
                  className="px-4 py-2 text-xs font-semibold text-[#0b0f19] bg-[#2ec4b6] hover:bg-[#34dbcb] rounded-lg transition-all flex items-center gap-1"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5" /> Download ({note.downloads_count})
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. UPLOAD NOTE MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#131926] border border-[#1e293b] rounded-2xl p-6 shadow-2xl animate-fade-in text-left">
            <h3 className="font-outfit font-bold text-2xl mb-4">Upload Study Note</h3>
            <form onSubmit={handleUploadNote} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Note Title</label>
                <input
                  type="text"
                  placeholder="e.g. Backprop optimization tables"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Subject / Code</label>
                <input
                  type="text"
                  placeholder="e.g. Machine Learning (AI-301)"
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Tags (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="parsing, theory"
                    value={noteTags}
                    onChange={(e) => setNoteTags(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#94a3b8] uppercase tracking-wider">Target Guild (Optional)</label>
                  <select
                    value={noteCommunity}
                    onChange={(e) => setNoteCommunity(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0b0f19] border border-[#1e293b] rounded-lg text-sm focus:outline-none focus:border-[#ff9f1c]"
                  >
                    <option value="">Public Upload</option>
                    {communities.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* File Select Mock */}
              <div className="p-4 bg-[#0b0f19]/40 border border-[#1e293b] rounded-lg flex flex-col items-center justify-center border-dashed">
                <AlertCircle className="w-6 h-6 text-[#2ec4b6] mb-1" />
                <span className="text-[10px] text-[#94a3b8]">Select PDF/DOCX file up to 25MB</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.pptx"
                  onChange={(e) => setNoteFile(e.files ? e.files[0] : null)}
                  className="hidden"
                  id="note-file-picker"
                />
                <label htmlFor="note-file-picker" className="mt-2 px-3 py-1 bg-[#131926] border border-[#1e293b] text-[10px] font-semibold rounded cursor-pointer hover:bg-[#0b0f19]">
                  Browse Files
                </label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-[#1e293b]">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-2.5 text-xs font-semibold text-[#f8fafc] border border-[#1e293b] rounded-lg hover:bg-[#131926] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadLoading}
                  className="flex-1 py-2.5 text-xs font-semibold text-[#0b0f19] bg-[#ff9f1c] rounded-lg hover:bg-[#ffa834] transition-all"
                >
                  {uploadLoading ? "Uploading..." : "Publish Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
