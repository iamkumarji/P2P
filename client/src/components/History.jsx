import { useState, useEffect } from 'react';
import { api } from '../services/api';

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await api.getHistory();
      setHistory(data.history || []);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear the download history?')) return;
    try {
      await api.clearHistory();
      setHistory([]);
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
        <p className="text-gray-400 mt-4">Loading history...</p>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
        <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-lg font-medium text-gray-400 mb-2">No Download History</h3>
        <p className="text-sm text-gray-500">
          Completed downloads will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-white">Download History</h3>
        <button
          onClick={handleClearHistory}
          className="text-sm text-red-400 hover:text-red-300 transition-colors"
        >
          Clear History
        </button>
      </div>

      <div className="space-y-3">
        {history.map((item, idx) => (
          <div
            key={`${item.infoHash}-${idx}`}
            className="bg-gray-800 rounded-xl p-4 border border-gray-700"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-white truncate" title={item.name}>
                  {item.name}
                </h4>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                  <span>{formatSize(item.size)}</span>
                  <span>{item.files?.length || 0} files</span>
                  <span>{formatDate(item.completedAt)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                  Completed
                </span>
              </div>
            </div>

            {item.files && item.files.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-700">
                <div className="text-xs text-gray-500 mb-2">Files:</div>
                <div className="space-y-1">
                  {item.files.slice(0, 5).map((file, fileIdx) => (
                    <div key={fileIdx} className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="truncate">{file.name}</span>
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        ({formatSize(file.size)})
                      </span>
                    </div>
                  ))}
                  {item.files.length > 5 && (
                    <div className="text-xs text-gray-500">
                      +{item.files.length - 5} more files
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function formatSize(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

export default History;
