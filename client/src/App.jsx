import { useState, useEffect } from 'react';
import AddTorrent from './components/AddTorrent';
import TorrentList from './components/TorrentList';
import History from './components/History';
import { useSocket } from './hooks/useSocket';
import { api } from './services/api';

function App() {
  const [torrents, setTorrents] = useState([]);
  const [activeTab, setActiveTab] = useState('downloads');
  const [stats, setStats] = useState(null);

  const socket = useSocket('http://localhost:3001');

  useEffect(() => {
    if (!socket) return;

    socket.on('torrents:list', (list) => {
      setTorrents(list);
    });

    socket.on('torrent:added', (torrent) => {
      setTorrents(prev => {
        const exists = prev.find(t => t.infoHash === torrent.infoHash);
        if (exists) return prev;
        return [...prev, torrent];
      });
    });

    socket.on('torrent:progress', (data) => {
      setTorrents(prev => prev.map(t =>
        t.infoHash === data.infoHash ? { ...t, ...data } : t
      ));
    });

    socket.on('torrent:done', (torrent) => {
      setTorrents(prev => prev.map(t =>
        t.infoHash === torrent.infoHash ? { ...t, ...torrent, done: true } : t
      ));
    });

    socket.on('torrent:paused', ({ infoHash }) => {
      setTorrents(prev => prev.map(t =>
        t.infoHash === infoHash ? { ...t, paused: true } : t
      ));
    });

    socket.on('torrent:resumed', ({ infoHash }) => {
      setTorrents(prev => prev.map(t =>
        t.infoHash === infoHash ? { ...t, paused: false } : t
      ));
    });

    socket.on('torrent:removed', ({ infoHash }) => {
      setTorrents(prev => prev.filter(t => t.infoHash !== infoHash));
    });

    socket.on('torrent:error', ({ infoHash, message }) => {
      console.error(`Torrent error (${infoHash}):`, message);
    });

    return () => {
      socket.off('torrents:list');
      socket.off('torrent:added');
      socket.off('torrent:progress');
      socket.off('torrent:done');
      socket.off('torrent:paused');
      socket.off('torrent:resumed');
      socket.off('torrent:removed');
      socket.off('torrent:error');
    };
  }, [socket]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getStats();
        setStats(data.stats);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAddTorrent = async (magnetUri) => {
    try {
      await api.addMagnet(magnetUri);
    } catch (err) {
      alert(`Failed to add torrent: ${err.message}`);
    }
  };

  const handleUploadTorrent = async (file) => {
    try {
      await api.uploadTorrentFile(file);
    } catch (err) {
      alert(`Failed to upload torrent: ${err.message}`);
    }
  };

  const handlePause = async (infoHash) => {
    try {
      await api.pauseTorrent(infoHash);
    } catch (err) {
      console.error('Failed to pause:', err);
    }
  };

  const handleResume = async (infoHash) => {
    try {
      await api.resumeTorrent(infoHash);
    } catch (err) {
      console.error('Failed to resume:', err);
    }
  };

  const handleRemove = async (infoHash, deleteFiles = false) => {
    try {
      await api.removeTorrent(infoHash, deleteFiles);
    } catch (err) {
      console.error('Failed to remove:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M6 4l9 6-9 6V4z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">TorrentWeb</h1>
                <p className="text-xs text-gray-400">P2P File Sharing</p>
              </div>
            </div>
            {stats && (
              <div className="flex gap-4 text-sm">
                <div className="text-green-400">
                  Down: {formatSpeed(stats.totalDownloadSpeed)}
                </div>
                <div className="text-blue-400">
                  Up: {formatSpeed(stats.totalUploadSpeed)}
                </div>
                <div className="text-gray-400">
                  Active: {stats.activeTorrents}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <AddTorrent
          onAddMagnet={handleAddTorrent}
          onUploadFile={handleUploadTorrent}
        />

        <div className="mt-6">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setActiveTab('downloads')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'downloads'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              Downloads ({torrents.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              History
            </button>
          </div>

          {activeTab === 'downloads' ? (
            <TorrentList
              torrents={torrents}
              onPause={handlePause}
              onResume={handleResume}
              onRemove={handleRemove}
            />
          ) : (
            <History />
          )}
        </div>
      </main>

      <footer className="border-t border-gray-800 mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-gray-500 text-sm">
          Built with WebTorrent - P2P Communication Demo
        </div>
      </footer>
    </div>
  );
}

function formatSpeed(bytes) {
  if (bytes === 0) return '0 B/s';
  const k = 1024;
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export default App;
