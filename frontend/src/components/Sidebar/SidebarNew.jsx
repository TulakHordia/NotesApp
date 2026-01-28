import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotesStore } from '../../store/notesStore';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { notesApi } from '../../api/notes';
import {
  BookOpen,
  Plus,
  Folder,
  Star,
  Archive,
  LogOut,
  Search,
  Book,
  Briefcase,
  Home,
  Heart,
  Code,
  Coffee,
  Lightbulb,
  Camera,
  Music,
  Palette,
  Settings,
  Edit3,
  Moon,
  Sun,
  X,
  Terminal,
} from 'lucide-react';

// Available icons for notebooks
const NOTEBOOK_ICONS = {
  folder: Folder,
  book: Book,
  briefcase: Briefcase,
  home: Home,
  heart: Heart,
  code: Code,
  coffee: Coffee,
  lightbulb: Lightbulb,
  camera: Camera,
  music: Music,
  palette: Palette,
  settings: Settings,
  edit: Edit3,
};

// Predefined colors
const COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#EF4444', // Red
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#6366F1', // Indigo
  '#14B8A6', // Teal
];

export default function Sidebar({ onCreateNote }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showNewNotebookForm, setShowNewNotebookForm] = useState(false);
  const [newNotebookName, setNewNotebookName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('folder');
  const [selectedColor, setSelectedColor] = useState('#3B82F6');
  const [editingNotebook, setEditingNotebook] = useState(null);
  const { notebooks, addNotebook, updateNotebook } = useNotesStore();
  const { user, logout } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();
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
      const response = await notesApi.createNotebook({
        name: newNotebookName,
        icon: selectedIcon,
        color: selectedColor,
      });
      addNotebook(response.data);
      setNewNotebookName('');
      setSelectedIcon('folder');
      setSelectedColor('#3B82F6');
      setShowNewNotebookForm(false);
    } catch (error) {
      console.error('Failed to create notebook:', error);
    }
  };

  const handleUpdateNotebook = async (id, updates) => {
    try {
      const response = await notesApi.updateNotebook(id, updates);
      updateNotebook(id, response.data);
      setEditingNotebook(null);
    } catch (error) {
      console.error('Failed to update notebook:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getIconComponent = (iconName) => {
    return NOTEBOOK_ICONS[iconName] || Folder;
  };

  return (
    <div className={`h-full flex flex-col ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
      {/* Header */}
      <div className={`p-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className={`w-6 h-6 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
          <span className={`font-bold text-lg ${isDark ? 'text-white' : 'text-gray-900'}`}>
            My Notes
          </span>
          <button
            onClick={toggleTheme}
            className={`ml-auto p-2 rounded-lg transition ${
              isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
            }`}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className={`absolute left-3 top-2.5 w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search notes..."
            className={`w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${
              isDark
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
            }`}
          />
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className={`mt-2 border rounded-lg max-h-64 overflow-y-auto ${
            isDark ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'
          }`}>
            {searchResults.map((note) => (
              <button
                key={note.id}
                onClick={() => {
                  navigate(`/note/${note.id}`);
                  setSearchQuery('');
                  setSearchResults([]);
                }}
                className={`w-full text-left p-2 border-b last:border-b-0 ${
                  isDark
                    ? 'hover:bg-gray-600 border-gray-600'
                    : 'hover:bg-gray-50 border-gray-100'
                }`}
              >
                <div className={`font-medium text-sm truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {note.title}
                </div>
                <div className={`text-xs truncate ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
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
          onClick={() => {
            console.log('New Note button clicked!', { onCreateNote });
            if (!onCreateNote) {
              alert('Error: onCreateNote function not provided. Check NotesPage.jsx');
              return;
            }
            try {
              onCreateNote(null);
            } catch (error) {
              console.error('Error creating note:', error);
              alert('Error creating note: ' + error.message);
            }
          }}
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
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              isDark
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BookOpen size={18} />
            <span>All Notes</span>
          </button>

          <button
            onClick={() => navigate('/?filter=favorites')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              isDark
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Star size={18} />
            <span>Favorites</span>
          </button>

          <button
            onClick={() => navigate('/?filter=archived')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              isDark
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Archive size={18} />
            <span>Archived</span>
          </button>

          {/* PowerShell Wiki */}
          <button
            onClick={() => navigate('/powershell')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition ${
              isDark
                ? 'text-gray-300 hover:bg-gray-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Terminal size={18} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
            <span>PowerShell Wiki</span>
          </button>
        </div>

        {/* Notebooks */}
        <div className="mt-6">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className={`text-xs font-semibold uppercase ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Notebooks
            </span>
            <button
              onClick={() => setShowNewNotebookForm(true)}
              className={`p-1 rounded ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              <Plus size={14} className={isDark ? 'text-gray-400' : 'text-gray-500'} />
            </button>
          </div>

          {/* New Notebook Form */}
          {showNewNotebookForm && (
            <div className={`px-3 mb-2 p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  New Notebook
                </span>
                <button
                  onClick={() => setShowNewNotebookForm(false)}
                  className={`p-1 rounded ${isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-200'}`}
                >
                  <X size={16} className={isDark ? 'text-gray-400' : 'text-gray-500'} />
                </button>
              </div>
              <form onSubmit={handleCreateNotebook} className="space-y-3">
                <input
                  type="text"
                  value={newNotebookName}
                  onChange={(e) => setNewNotebookName(e.target.value)}
                  placeholder="Notebook name..."
                  autoFocus
                  className={`w-full px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${
                    isDark
                      ? 'bg-gray-600 border-gray-500 text-white'
                      : 'bg-white border-gray-300'
                  }`}
                />

                {/* Icon Selector */}
                <div>
                  <label className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Icon</label>
                  <div className="grid grid-cols-6 gap-1 mt-1">
                    {Object.entries(NOTEBOOK_ICONS).map(([key, Icon]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedIcon(key)}
                        className={`p-2 rounded transition ${
                          selectedIcon === key
                            ? 'bg-blue-600 text-white'
                            : isDark
                            ? 'hover:bg-gray-600 text-gray-400'
                            : 'hover:bg-gray-200 text-gray-600'
                        }`}
                      >
                        <Icon size={16} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selector */}
                <div>
                  <label className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Color</label>
                  <div className="grid grid-cols-5 gap-2 mt-1">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`w-8 h-8 rounded-full transition ${
                          selectedColor === color ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                >
                  Create
                </button>
              </form>
            </div>
          )}

          {/* Notebooks List */}
          <div className="space-y-1">
            {notebooks.map((notebook) => {
              const IconComponent = getIconComponent(notebook.icon);
              return (
                <div key={notebook.id}>
                  <button
                    onClick={() => navigate(`/notebook/${notebook.id}`)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setEditingNotebook(notebook.id === editingNotebook ? null : notebook.id);
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition group ${
                      isDark
                        ? 'text-gray-300 hover:bg-gray-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <IconComponent size={18} style={{ color: notebook.color }} />
                    <span className="flex-1 truncate text-left">{notebook.name}</span>
                    <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      {notebook.note_count || 0}
                    </span>
                  </button>

                  {/* Edit Notebook (Right-click menu simulation) */}
                  {editingNotebook === notebook.id && (
                    <div className={`mx-3 mb-2 p-2 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <div className="grid grid-cols-6 gap-1 mb-2">
                        {Object.entries(NOTEBOOK_ICONS).map(([key, Icon]) => (
                          <button
                            key={key}
                            onClick={() => handleUpdateNotebook(notebook.id, { icon: key })}
                            className={`p-1.5 rounded transition ${
                              notebook.icon === key
                                ? 'bg-blue-600 text-white'
                                : isDark
                                ? 'hover:bg-gray-600 text-gray-400'
                                : 'hover:bg-gray-200 text-gray-600'
                            }`}
                          >
                            <Icon size={14} />
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1">
                        {COLORS.slice(0, 5).map((color) => (
                          <button
                            key={color}
                            onClick={() => handleUpdateNotebook(notebook.id, { color })}
                            className={`w-6 h-6 rounded-full transition ${
                              notebook.color === color ? 'ring-2 ring-blue-500' : ''
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className={`p-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <span className={`text-sm font-medium truncate ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              {user?.username}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className={`p-2 rounded-lg transition ${
              isDark
                ? 'text-gray-400 hover:text-red-400 hover:bg-gray-700'
                : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
            }`}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
