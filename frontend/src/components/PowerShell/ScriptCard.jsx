import { useState } from 'react';
import { useThemeStore } from '../../store/themeStore';
import { Copy, Check, Star, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function ScriptCard({ script, onEdit, onDelete, onToggleFavorite }) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { isDark } = useThemeStore();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(script.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const codePreview = script.code.split('\n').slice(0, 5).join('\n');
  const hasMoreLines = script.code.split('\n').length > 5;

  return (
    <div className={`rounded-lg border overflow-hidden ${
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    }`}>
      {/* Header */}
      <div className={`flex items-center justify-between px-4 py-3 border-b ${
        isDark ? 'border-gray-700' : 'border-gray-200'
      }`}>
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {script.title}
          </h3>
          {script.category && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'
            }`}>
              {script.category}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={() => onToggleFavorite(script.id)}
            className={`p-1.5 rounded transition ${
              script.is_favorite
                ? 'text-yellow-500'
                : isDark ? 'text-gray-500 hover:text-yellow-500' : 'text-gray-400 hover:text-yellow-500'
            }`}
            title={script.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star size={16} fill={script.is_favorite ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => onEdit(script)}
            className={`p-1.5 rounded transition ${
              isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-500 hover:text-blue-600'
            }`}
            title="Edit script"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(script.id)}
            className={`p-1.5 rounded transition ${
              isDark ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 hover:text-red-600'
            }`}
            title="Delete script"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Description */}
      {script.description && (
        <div className={`px-4 py-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          {script.description}
        </div>
      )}

      {/* Code Block */}
      <div className="relative">
        <div className={`absolute top-2 right-2 z-10`}>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition ${
              copied
                ? 'bg-green-600 text-white'
                : isDark
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {copied ? (
              <>
                <Check size={12} />
                Copied!
              </>
            ) : (
              <>
                <Copy size={12} />
                Copy
              </>
            )}
          </button>
        </div>
        <pre className={`p-4 pt-10 overflow-x-auto text-sm font-mono ${
          isDark ? 'bg-gray-900 text-green-400' : 'bg-gray-50 text-gray-800'
        }`}>
          <code>{expanded ? script.code : codePreview}</code>
        </pre>
        {hasMoreLines && (
          <button
            onClick={() => setExpanded(!expanded)}
            className={`w-full flex items-center justify-center gap-1 py-2 text-sm transition ${
              isDark
                ? 'bg-gray-900 text-gray-400 hover:text-gray-200'
                : 'bg-gray-50 text-gray-500 hover:text-gray-700'
            }`}
          >
            {expanded ? (
              <>
                <ChevronUp size={16} />
                Show less
              </>
            ) : (
              <>
                <ChevronDown size={16} />
                Show more ({script.code.split('\n').length - 5} more lines)
              </>
            )}
          </button>
        )}
      </div>

      {/* Tags */}
      {script.tags && script.tags.length > 0 && (
        <div className={`px-4 py-2 flex flex-wrap gap-1 border-t ${
          isDark ? 'border-gray-700' : 'border-gray-200'
        }`}>
          {script.tags.map((tag, index) => (
            <span
              key={index}
              className={`text-xs px-2 py-0.5 rounded ${
                isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
              }`}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
