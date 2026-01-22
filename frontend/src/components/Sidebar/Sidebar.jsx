import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotesStore } from '../../store/notesStore';
import { useAuthStore } from '../../store/authStore';
import { notesApi } from '../../api/notes';
import {
  BookOpen,
  Plus,
  Folder,
  Star,
  Archive,
  LogOut,
  Search,
  Trash2,
} from 'lucide-react';

export default function Sidebar({ onCreateNote }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showNewNotebookForm, setShowNewNotebookForm] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');
  const { notebooks, addNotebook } = useNotesStore();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      try {
        const response = await notesApi.search(query);
        setSearchResults(response.data);
      } catch (error) {
        console.error('Search failed:', error);
      }
    } else {
      setSearchResults([]);
    }
  };

  const handleCreateNotebook = async (e) => {
    e.preventDefault();
    if (!newNotebookName.trim()) return;

    try {
      const response = await notesApi.createNotebook({ name: newNotebookName });
      addNotebook(response.data);
      setNewNotebookName('');
      setShowNewNotebookForm(false);
    } catch (error) {
      console.error('Failed to create notebook:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-6 h-6 text-blue-600" />
          <span className="font-bold text-lg">Tulaks Wiki</span>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="mt-2 bg-white border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
            {searchResults.map((note) => (
              <button
                key={note.id}
                onClick={() => {
                  navigate(`/note/${note.id}`);
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className="w-full text-left p-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
              >
                <div className="font-medium text-sm truncate">{note.title}</div>
                <div className="text-xs text-gray-500 truncate">
                  {note.notebook_name || 'No notebook'}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="p-4 space-y-2">
        <button
          onClick={() => onCreateNote(null)}
          className="w-full flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={18} />
          <span>New Note</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2">
        <div className="space-y-1">
          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
          >
            <BookOpen size={18} />
            <span>All Notes</span>
          </button>

          <button
            onClick={() => navigate('/?filter=favorites')}
            className="w-full flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
          >
            <Star size={18} />
            <span>Favorites</span>
          </button>

          <button
            onClick={() => navigate('/?filter=archived')}
            className="w-full flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
          >
            <Archive size={18} />
            <span>Archived</span>
          </button>
        </div>

        {/* Notebooks */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">Notebooks</span>
            <button
              onClick={() => setShowNewNotebookForm(true)}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <Plus size={14} className="text-gray-500" />
            </button>
          </div>

          {showNewNotebookForm && (
            <form onSubmit={handleCreateNotebook} className="px-3 mb-2">
              <input
                type="text"
                value={newNotebookName}
                onChange={(e) => setNewNotebookName(e.target.value)}
                placeholder="Notebook name..."
                autoFocus
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                onBlur={() => {
                  if (!newNotebookName.trim()) {
                    setShowNewNotebookForm(false);
                  }
                }}
              />
            </form>
          )}

          <div className="space-y-1">
            {notebooks.map((notebook) => (
              <button
                key={notebook.id}
                onClick={() => navigate(`/notebook/${notebook.id}`)}
                className="w-full flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition group"
              >
                <Folder size={18} style={{ color: notebook.color }} />
                <span className="flex-1 truncate text-left">{notebook.name}</span>
                <span className="text-xs text-gray-400">{notebook.note_count || 0}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700 truncate">
              {user?.username}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
