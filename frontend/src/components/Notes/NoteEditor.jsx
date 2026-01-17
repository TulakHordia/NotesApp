import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotesStore } from '../../store/notesStore';
import { useThemeStore } from '../../store/themeStore';
import { notesApi } from '../../api/notes';
import TipTapEditor from '../Editor/TipTapEditor';
import { Star, Archive, Trash2, Folder, Save } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import debounce from 'lodash.debounce';

export default function NoteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentNote, setCurrentNote, updateNote, deleteNote, notebooks } = useNotesStore();
  const { isDark } = useThemeStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadNote();
  }, [id]);

  const loadNote = async () => {
    try {
      const response = await notesApi.getNote(id);
      const note = response.data;
      setCurrentNote(note);
      setTitle(note.title);
      setContent(note.content);
    } catch (error) {
      console.error('Failed to load note:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveNote = async (updates) => {
    setSaving(true);
    try {
      const response = await notesApi.updateNote(id, updates);
      updateNote(parseInt(id), response.data);
    } catch (error) {
      console.error('Failed to save note:', error);
    } finally {
      setSaving(false);
    }
  };

  const debouncedSave = useCallback(
    debounce((updates) => saveNote(updates), 1000),
    [id]
  );

  const handleTitleChange = (newTitle) => {
    setTitle(newTitle);
    debouncedSave({ title: newTitle });
  };

  const handleContentChange = (newContent) => {
    setContent(newContent);
    debouncedSave({ content: newContent });
  };

  const handleToggleFavorite = async () => {
    const newValue = !currentNote.is_favorite;
    await saveNote({ is_favorite: newValue });
    setCurrentNote({ ...currentNote, is_favorite: newValue });
  };

  const handleToggleArchive = async () => {
    const newValue = !currentNote.is_archived;
    await saveNote({ is_archived: newValue });
    setCurrentNote({ ...currentNote, is_archived: newValue });
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await notesApi.deleteNote(id);
        deleteNote(parseInt(id));
        navigate('/');
      } catch (error) {
        console.error('Failed to delete note:', error);
      }
    }
  };

  const handleNotebookChange = async (e) => {
    const notebookId = e.target.value ? parseInt(e.target.value) : null;
    await saveNote({ notebook_id: notebookId });
    setCurrentNote({ ...currentNote, notebook_id: notebookId });
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className={isDark ? 'text-gray-400' : 'text-gray-500'}>Loading note...</div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Toolbar */}
      <div className={`border-b px-6 py-3 flex items-center justify-between ${
        isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center gap-3">
          <select
            value={currentNote?.notebook_id || ''}
            onChange={handleNotebookChange}
            className={`px-3 py-1.5 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${
              isDark
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          >
            <option value="">No Notebook</option>
            {notebooks.map((notebook) => (
              <option key={notebook.id} value={notebook.id}>
                {notebook.name}
              </option>
            ))}
          </select>

          {saving && (
            <div className={`flex items-center gap-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              <Save size={16} className="animate-pulse" />
              <span>Saving...</span>
            </div>
          )}

          {!saving && currentNote?.updated_at && (
            <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Last edited {formatDistanceToNow(new Date(currentNote.updated_at), { addSuffix: true })}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleFavorite}
            className={`p-2 rounded-lg transition ${
              currentNote?.is_favorite
                ? 'text-yellow-500 bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-900/20 dark:hover:bg-yellow-900/30'
                : isDark
                ? 'text-gray-400 hover:bg-gray-700'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
            title={currentNote?.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star size={20} className={currentNote?.is_favorite ? 'fill-current' : ''} />
          </button>

          <button
            onClick={handleToggleArchive}
            className={`p-2 rounded-lg transition ${
              currentNote?.is_archived
                ? 'text-blue-500 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/30'
                : isDark
                ? 'text-gray-400 hover:bg-gray-700'
                : 'text-gray-500 hover:bg-gray-100'
            }`}
            title={currentNote?.is_archived ? 'Unarchive' : 'Archive'}
          >
            <Archive size={20} />
          </button>

          <button
            onClick={handleDelete}
            className={`p-2 rounded-lg transition ${
              isDark
                ? 'text-gray-400 hover:text-red-400 hover:bg-gray-700'
                : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
            }`}
            title="Delete note"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Note title..."
            className={`w-full text-4xl font-bold mb-6 border-none outline-none bg-transparent ${
              isDark ? 'text-white placeholder-gray-600' : 'text-gray-900 placeholder-gray-300'
            }`}
          />

          <TipTapEditor
            content={content}
            onChange={handleContentChange}
            placeholder="Start writing your note..."
            isDark={isDark}
          />
        </div>
      </div>
    </div>
  );
}
