import { useState, useEffect } from 'react';
import { useThemeStore } from '../store/themeStore';
import { usePowershellStore } from '../store/powershellStore';
import { powershellApi } from '../api/notes';
import ScriptCard from '../components/PowerShell/ScriptCard';
import ScriptEditor from '../components/PowerShell/ScriptEditor';
import {
  Plus,
  Search,
  Filter,
  Terminal,
  Star,
  FolderOpen,
} from 'lucide-react';

export default function PowerShellWikiPage() {
  const { isDark } = useThemeStore();
  const {
    scripts,
    setScripts,
    categories,
    setCategories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    addScript,
    updateScript,
    deleteScript,
  } = usePowershellStore();

  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingScript, setEditingScript] = useState(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [scriptsRes, categoriesRes] = await Promise.all([
        powershellApi.getScripts(),
        powershellApi.getCategories(),
      ]);
      setScripts(scriptsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Failed to load PowerShell scripts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveScript = async (scriptData) => {
    if (scriptData.id) {
      // Update existing
      const response = await powershellApi.updateScript(scriptData.id, scriptData);
      updateScript(scriptData.id, response.data);
    } else {
      // Create new
      const response = await powershellApi.createScript(scriptData);
      addScript(response.data);
      // Refresh categories if new one was added
      if (scriptData.category && !categories.includes(scriptData.category)) {
        setCategories([...categories, scriptData.category].sort());
      }
    }
  };

  const handleDeleteScript = async (id) => {
    if (!confirm('Are you sure you want to delete this script?')) return;
    try {
      await powershellApi.deleteScript(id);
      deleteScript(id);
    } catch (error) {
      console.error('Failed to delete script:', error);
    }
  };

  const handleToggleFavorite = async (id) => {
    const script = scripts.find((s) => s.id === id);
    if (!script) return;
    try {
      await powershellApi.updateScript(id, { is_favorite: !script.is_favorite });
      updateScript(id, { is_favorite: !script.is_favorite });
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

  const handleEditScript = (script) => {
    setEditingScript(script);
    setShowEditor(true);
  };

  const handleNewScript = () => {
    setEditingScript(null);
    setShowEditor(true);
  };

  // Filter scripts
  const filteredScripts = scripts.filter((script) => {
    if (showFavoritesOnly && !script.is_favorite) return false;
    if (selectedCategory && script.category !== selectedCategory) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        script.title.toLowerCase().includes(query) ||
        script.description?.toLowerCase().includes(query) ||
        script.code.toLowerCase().includes(query) ||
        script.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    }
    return true;
  });

  if (loading) {
    return (
      <div className={`h-full flex items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading scripts...</div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-hidden flex flex-col ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`px-6 py-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Terminal className={`w-8 h-8 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
            <div>
              <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                PowerShell Wiki
              </h1>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {scripts.length} scripts in your collection
              </p>
            </div>
          </div>
          <button
            onClick={handleNewScript}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={18} />
            New Script
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className={`absolute left-3 top-2.5 w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search scripts..."
              className={`w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${
                isDark
                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500'
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter size={16} className={isDark ? 'text-gray-400' : 'text-gray-500'} />
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className={`px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${
                isDark
                  ? 'bg-gray-800 border-gray-700 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Favorites Toggle */}
          <button
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition ${
              showFavoritesOnly
                ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500'
                : isDark
                  ? 'border-gray-700 text-gray-400 hover:border-gray-600'
                  : 'border-gray-300 text-gray-600 hover:border-gray-400'
            }`}
          >
            <Star size={16} fill={showFavoritesOnly ? 'currentColor' : 'none'} />
            Favorites
          </button>
        </div>
      </div>

      {/* Scripts Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredScripts.length === 0 ? (
          <div className={`flex flex-col items-center justify-center h-full text-center ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <FolderOpen size={48} className="mb-4 opacity-50" />
            {scripts.length === 0 ? (
              <>
                <p className="text-lg font-medium mb-2">No scripts yet</p>
                <p className="text-sm mb-4">Start building your PowerShell script collection</p>
                <button
                  onClick={handleNewScript}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <Plus size={18} />
                  Create your first script
                </button>
              </>
            ) : (
              <>
                <p className="text-lg font-medium mb-2">No matching scripts</p>
                <p className="text-sm">Try adjusting your filters or search query</p>
              </>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
            {filteredScripts.map((script) => (
              <ScriptCard
                key={script.id}
                script={script}
                onEdit={handleEditScript}
                onDelete={handleDeleteScript}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>

      {/* Script Editor Modal */}
      {showEditor && (
        <ScriptEditor
          script={editingScript}
          categories={categories}
          onSave={handleSaveScript}
          onClose={() => {
            setShowEditor(false);
            setEditingScript(null);
          }}
        />
      )}
    </div>
  );
}
