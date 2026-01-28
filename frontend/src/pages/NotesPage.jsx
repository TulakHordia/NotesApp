import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { useNotesStore } from '../store/notesStore';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { notesApi } from '../api/notes';
import Sidebar from '../components/Sidebar/SidebarNew';
import NotesList from '../components/Notes/NotesList';
import NoteEditor from '../components/Notes/NoteEditor';
import PowerShellWikiPage from './PowerShellWikiPage';
import { Menu, X } from 'lucide-react';

export default function NotesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const { notes, notebooks, setNotes, setNotebooks } = useNotesStore();
  const { isDark } = useThemeStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [notesRes, notebooksRes] = await Promise.all([
        notesApi.getNotes({ is_archived: false }),
        notesApi.getNotebooks(),
      ]);
      setNotes(notesRes.data);
      setNotebooks(notebooksRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNote = async (notebookId) => {
    console.log('handleCreateNote called with notebookId:', notebookId);
    try {
      console.log('Creating note via API...');

      // Build the note data, omitting notebook_id if it's null
      const noteData = {
        title: 'Untitled',
        content: '',
      };

      // Only include notebook_id if it's a valid number
      if (notebookId) {
        noteData.notebook_id = notebookId;
      }

      const response = await notesApi.createNote(noteData);
      console.log('Note created successfully:', response.data);
      const newNote = response.data;
      useNotesStore.getState().addNote(newNote);
      console.log('Navigating to note:', newNote.id);
      navigate(`/note/${newNote.id}`);
    } catch (error) {
      console.error('Failed to create note:', error);
      alert('Failed to create note: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading...</div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } transition-all duration-300 overflow-hidden border-r ${
          isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
        }`}
      >
        <Sidebar onCreateNote={handleCreateNote} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className={`h-14 border-b flex items-center px-4 ${
          isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
        }`}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-2 rounded-lg transition ${
              isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<NotesList notes={notes} />} />
            <Route path="/note/:id" element={<NoteEditor />} />
            <Route path="/notebook/:notebookId" element={<NotesList notes={notes} />} />
            <Route path="/powershell" element={<PowerShellWikiPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
