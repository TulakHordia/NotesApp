import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useNotesStore } from '../../store/notesStore';
import { useThemeStore } from '../../store/themeStore';
import { formatDistanceToNow } from 'date-fns';
import { Star, Archive, Folder } from 'lucide-react';
import { useEffect, useState } from 'react';
import { notesApi } from '../../api/notes';

export default function NotesList() {
  const navigate = useNavigate();
  const { notebookId } = useParams();
  const [searchParams] = useSearchParams();
  const filter = searchParams.get('filter');
  const { notes, setNotes } = useNotesStore();
  const { isDark } = useThemeStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, [notebookId, filter]);

  const loadNotes = async () => {
    setLoading(true);
    try {
      const params = {};

      if (notebookId) {
        params.notebook_id = notebookId;
      }

      if (filter === 'favorites') {
        params.is_favorite = true;
      } else if (filter === 'archived') {
        params.is_archived = true;
      } else {
        params.is_archived = false;
      }

      const response = await notesApi.getNotes(params);
      setNotes(response.data);
    } catch (error) {
      console.error('Failed to load notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (filter === 'favorites') return 'Favorites';
    if (filter === 'archived') return 'Archived';
    if (notebookId) {
      const notebook = useNotesStore.getState().notebooks.find(n => n.id === parseInt(notebookId));
      return notebook?.name || 'Notebook';
    }
    return 'All Notes';
  };

  const stripHtml = (html) => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className={isDark ? 'text-gray-400' : 'text-gray-500'}>Loading notes...</div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto p-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto">
        <h1 className={`text-3xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-800'}`}>
          {getTitle()}
        </h1>

        {notes.length === 0 ? (
          <div className={`rounded-lg border p-12 text-center ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
              No notes yet. Create one to get started!
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <button
                key={note.id}
                onClick={() => navigate(`/note/${note.id}`)}
                className={`border rounded-lg p-4 hover:shadow-md transition text-left group ${
                  isDark
                    ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className={`font-semibold truncate flex-1 transition ${
                    isDark
                      ? 'text-white group-hover:text-blue-400'
                      : 'text-gray-800 group-hover:text-blue-600'
                  }`}>
                    {note.title || 'Untitled'}
                  </h3>
                  <div className="flex gap-1 ml-2">
                    {note.is_favorite && (
                      <Star size={16} className="text-yellow-500 fill-yellow-500" />
                    )}
                    {note.is_archived && (
                      <Archive size={16} className={isDark ? 'text-gray-500' : 'text-gray-400'} />
                    )}
                  </div>
                </div>

                <p className={`text-sm line-clamp-3 mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stripHtml(note.content) || 'No content'}
                </p>

                <div className={`flex items-center justify-between text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                  {note.notebook_name && (
                    <div className="flex items-center gap-1">
                      <Folder size={12} style={{ color: note.notebook_color }} />
                      <span className="truncate">{note.notebook_name}</span>
                    </div>
                  )}
                  <span className="ml-auto">
                    {formatDistanceToNow(new Date(note.updated_at), { addSuffix: true })}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
