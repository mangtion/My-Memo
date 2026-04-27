/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Tag as TagIcon, 
  Trash2, 
  X, 
  Save, 
  StickyNote, 
  Hash,
  Clock,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

const STORAGE_KEY = "mymemo.notes";

const SEED_DATA: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "디자인 시스템에 맞춰 타이포그래피와 컬러 팔레트를 정렬하세요. 그리드는 8px 단위입니다.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 디자인 패턴\n3. 리팩토링\n4. 실용주의 프로그래머",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "실시간 협업이 가능한 칸반 보드 웹앱. 드래그 앤 드롭과 다크 모드 지원 필수.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString()
  }
];

// --- Components ---

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Initialize data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse notes", e);
        setNotes(SEED_DATA);
      }
    } else {
      setNotes(SEED_DATA);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  const handleSaveNote = (title: string, body: string, tagsString: string) => {
    const tags = tagsString
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (editingNote) {
      const updatedNotes = notes.map(n => 
        n.id === editingNote.id 
          ? { ...n, title, body, tags, updatedAt: new Date().toISOString() } 
          : n
      );
      setNotes(updatedNotes);
    } else {
      const newNote: Note = {
        id: Date.now(),
        title,
        body,
        tags,
        updatedAt: new Date().toISOString()
      };
      setNotes([newNote, ...notes]);
    }
    setIsModalOpen(false);
    setEditingNote(null);
  };

  const handleDeleteNote = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (window.confirm("정말 이 메모를 삭제할까요?")) {
      const updatedNotes = notes.filter(n => n.id !== id);
      setNotes(updatedNotes);
      // Clean up empty storage if needed
      if (updatedNotes.length === 0) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  };

  const allTags = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesTag && matchesSearch;
    });
  }, [notes, searchQuery, selectedTag]);

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#43423E] font-sans selection:bg-[#5A5A40]/10 selection:text-[#5A5A40]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b border-[#E6E2D3]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 shrink-0 px-2 lg:px-0">
            <div className="w-10 h-10 bg-[#5A5A40] rounded-xl flex items-center justify-center shadow-lg shadow-[#5A5A40]/20">
              <StickyNote size={20} className="text-white" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-[#2D2C28] tracking-tight">MyMemo</h1>
          </div>

          <div className="flex-1 max-w-xl relative group mx-4 lg:mx-12">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A8A492] group-focus-within:text-[#5A5A40] transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="메모, 태그 검색..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#E6E2D3]/30 border-none rounded-full py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-[#5A5A40]/20 text-sm placeholder-[#A8A492] outline-none transition-all"
            />
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setEditingNote(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-[#5A5A40] hover:bg-[#4A4A35] text-white px-5 py-2.5 rounded-full font-medium shadow-lg shadow-[#5A5A40]/20 transition-colors shrink-0"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">New Memo</span>
          </motion.button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row h-[calc(100vh-80px)] overflow-hidden">
        {/* Sidebar */}
        <aside className="w-full md:w-64 border-r border-[#E6E2D3] bg-[#F2EFE8] p-6 flex flex-col gap-8 shrink-0 overflow-y-auto">
          <section>
            <h2 className="text-[11px] uppercase tracking-widest font-bold text-[#A8A492] mb-4 px-2">Categories</h2>
            <nav className="space-y-1">
              <button 
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${!selectedTag ? 'bg-white shadow-sm text-[#5A5A40]' : 'text-[#7A7664] hover:bg-[#E6E2D3]/50'}`}
              >
                <div className="flex items-center gap-3">
                  <Hash size={16} strokeWidth={2.5} />
                  <span>All Memos</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${!selectedTag ? 'bg-[#E6E2D3] text-[#7A7664]' : 'opacity-60'}`}>{notes.length}</span>
              </button>
            </nav>
          </section>

          <section>
            <h2 className="text-[11px] uppercase tracking-widest font-bold text-[#A8A492] mb-4 px-2">Popular Tags</h2>
            <div className="space-y-1">
              {allTags.map(([tag, count]) => (
                <button 
                  key={tag}
                  onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${selectedTag === tag ? 'bg-white shadow-sm text-[#5A5A40] font-medium' : 'text-[#7A7664] hover:bg-[#E6E2D3]/50'}`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <TagIcon size={16} className="shrink-0" />
                    <span className="truncate"># {tag}</span>
                  </div>
                  <span className="text-xs opacity-60 ml-2">{count}</span>
                </button>
              ))}
            </div>
          </section>
        </aside>

        {/* Main Grid */}
        <main className="flex-1 p-8 overflow-y-auto bg-[#F9F7F2]">
          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#A8A492]">
              <div className="bg-[#E6E2D3]/30 p-6 rounded-full mb-4">
                <StickyNote size={48} />
              </div>
              <p className="text-lg font-serif font-bold text-[#2D2C28]">No notes found</p>
              <p className="text-sm">Try another keyword or filter</p>
            </div>
          ) : (
            <motion.div 
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max"
            >
              <AnimatePresence mode="popLayout">
                {filteredNotes.map(note => (
                  <NoteCard 
                    key={note.id} 
                    note={note} 
                    onEdit={() => {
                      setEditingNote(note);
                      setIsModalOpen(true);
                    }}
                    onDelete={(e) => handleDeleteNote(e, note.id)} 
                    onTagClick={(tag) => setSelectedTag(tag)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </main>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <NoteModal 
            initialNote={editingNote} 
            onClose={() => setIsModalOpen(false)} 
            onSave={handleSaveNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Sub-components ---

interface NoteCardProps {
  note: Note;
  onDelete: (e: React.MouseEvent) => void;
  onEdit: () => void;
  onTagClick: (tag: string) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ note, onDelete, onEdit, onTagClick }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      onClick={onEdit}
      className="group relative bg-white border border-[#E6E2D3] rounded-2xl p-5 shadow-sm hover:shadow-md transition-all h-52 flex flex-col cursor-pointer overflow-hidden"
    >
      <button 
        onClick={onDelete}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 text-[#A8A492] hover:text-red-400 rounded-lg transition-all"
        title="삭제"
      >
        <Trash2 size={16} />
      </button>

      <div className="flex-1 overflow-hidden">
        <h3 className="font-serif text-lg font-bold text-[#2D2C28] mb-2 line-clamp-1 group-hover:text-[#5A5A40] transition-colors">
          {note.title || "제목 없음"}
        </h3>
        <p className="text-[#7A7664] text-sm leading-relaxed line-clamp-4 whitespace-pre-wrap">
          {note.body}
        </p>
      </div>
      
      <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-[#F9F7F2]">
        {note.tags.map(tag => (
          <button
            key={tag}
            onClick={(e) => {
              e.stopPropagation();
              onTagClick(tag);
            }}
            className="text-[10px] bg-[#F2EFE8] text-[#7A7664] hover:bg-[#E6E2D3] px-2 py-0.5 rounded uppercase font-bold tracking-wider transition-colors"
          >
            {tag}
          </button>
        ))}
      </div>
    </motion.div>
  );
};

interface NoteModalProps {
  initialNote: Note | null;
  onClose: () => void;
  onSave: (title: string, body: string, tags: string) => void;
}

const NoteModal: React.FC<NoteModalProps> = ({ initialNote, onClose, onSave }) => {
  const [title, setTitle] = useState(initialNote?.title || "");
  const [body, setBody] = useState(initialNote?.body || "");
  const [tags, setTags] = useState(initialNote?.tags.join(", ") || "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#2D2C28]/40 backdrop-blur-[2px]"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-[#F9F7F2] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-[#E6E2D3] flex flex-col max-h-[90vh]"
      >
        <div className="p-8 pb-4">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-serif font-bold text-[#2D2C28]">
              {initialNote ? "Edit Memo" : "New Memo"}
            </h3>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-[#E6E2D3]/50 rounded-full text-[#A8A492] transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase font-bold text-[#A8A492] mb-1.5 px-1 tracking-widest">Title</label>
              <input 
                type="text" 
                placeholder="Enter title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-white border border-[#E6E2D3] rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-[#5A5A40]/20 outline-none text-[#43423E] placeholder-[#A8A492]"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-[#A8A492] mb-1.5 px-1 tracking-widest">Body</label>
              <textarea 
                placeholder="Write your thoughts..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={6}
                className="w-full bg-white border border-[#E6E2D3] rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-[#5A5A40]/20 outline-none resize-none text-[#43423E] placeholder-[#A8A492] leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-bold text-[#A8A492] mb-1.5 px-1 tracking-widest flex items-center gap-1.5">
                <TagIcon size={12} />
                Tags (comma separated)
              </label>
              <input 
                type="text" 
                placeholder="design, work, ideas"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full bg-white border border-[#E6E2D3] rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-[#5A5A40]/20 outline-none text-[#5A5A40] font-medium placeholder-[#A8A492]"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 bg-[#F2EFE8] flex justify-end gap-3 px-8">
          <button 
            onClick={onClose}
            className="px-6 py-2 text-[#7A7664] font-medium hover:text-[#5A5A40] transition-colors"
          >
            Cancel
          </button>
          <button 
             onClick={() => onSave(title, body, tags)}
             disabled={!title.trim() && !body.trim()}
             className="bg-[#5A5A40] hover:bg-[#4A4A35] disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-2 rounded-full font-medium shadow-lg shadow-[#5A5A40]/10 transition-all font-sans"
          >
            Save Memo
          </button>
        </div>
      </motion.div>
    </div>
  );
};
