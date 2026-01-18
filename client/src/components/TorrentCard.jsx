import { useState } from 'react';
import ProgressBar from './ProgressBar';
import VideoPlayer from './VideoPlayer';

function TorrentCard({ torrent, onPause, onResume, onRemove }) {
  const [showFiles, setShowFiles] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);

  const progress = torrent.progress || 0;
  const isDone = torrent.done || progress >= 1;

  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-white truncate" title={torrent.name}>
              {torrent.name || 'Loading metadata...'}
            </h3>
            <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
              <span>{formatSize(torrent.size)}</span>
              <span>{torrent.numPeers || 0} peers</span>
              {!isDone && torrent.timeRemaining && torrent.timeRemaining !== Infinity && (
                <span>ETA: {formatTime(torrent.timeRemaining)}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isDone && (
              torrent.paused ? (
                <button
                  onClick={() => onResume(torrent.infoHash)}
                  className="p-2 text-gray-400 hover:text-green-400 hover:bg-gray-700 rounded-lg transition-colors"
                  title="Resume"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6 4l9 6-9 6V4z" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={() => onPause(torrent.infoHash)}
                  className="p-2 text-gray-400 hover:text-yellow-400 hover:bg-gray-700 rounded-lg transition-colors"
                  title="Pause"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              )
            )}

            <button
              onClick={() => setShowFiles(!showFiles)}
              className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-lg transition-colors"
              title="Show files"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
            </button>

            <button
              onClick={() => setShowConfirmDelete(true)}
              className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg transition-colors"
              title="Remove"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-4">
          <ProgressBar progress={progress} paused={torrent.paused} done={isDone} />
          <div className="flex justify-between mt-2 text-sm">
            <span className={isDone ? 'text-green-400' : 'text-gray-400'}>
              {isDone ? 'Completed' : `${(progress * 100).toFixed(1)}%`}
            </span>
            <div className="flex gap-4">
              <span className="text-green-400">
                {formatSpeed(torrent.downloadSpeed)} down
              </span>
              <span className="text-blue-400">
                {formatSpeed(torrent.uploadSpeed)} up
              </span>
            </div>
          </div>
        </div>
      </div>

      {showFiles && torrent.files && torrent.files.length > 0 && (
        <div className="border-t border-gray-700 px-4 py-3 bg-gray-850">
          <h4 className="text-sm font-medium text-gray-300 mb-2">Files ({torrent.files.length})</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {torrent.files.map((file, idx) => (
              <FileItem
                key={idx}
                file={file}
                infoHash={torrent.infoHash}
                isDone={isDone}
                onPlayVideo={(src, name) => setPlayingVideo({ src, name })}
              />
            ))}
          </div>
        </div>
      )}

      {showConfirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl p-6 max-w-sm w-full mx-4 border border-gray-700">
            <h3 className="text-lg font-medium text-white mb-2">Remove Torrent</h3>
            <p className="text-gray-400 text-sm mb-4">
              Do you want to also delete the downloaded files?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onRemove(torrent.infoHash, false);
                  setShowConfirmDelete(false);
                }}
                className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Remove Only
              </button>
              <button
                onClick={() => {
                  onRemove(torrent.infoHash, true);
                  setShowConfirmDelete(false);
                }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Files
              </button>
            </div>
            <button
              onClick={() => setShowConfirmDelete(false)}
              className="w-full mt-2 px-4 py-2 text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {playingVideo && (
        <VideoPlayer
          src={playingVideo.src}
          filename={playingVideo.name}
          onClose={() => setPlayingVideo(null)}
        />
      )}
    </div>
  );
}

function FileItem({ file, infoHash, isDone, onPlayVideo }) {
  const isVideo = /\.(mp4|webm|mkv|avi|mov|m4v)$/i.test(file.name);
  const isAudio = /\.(mp3|flac|wav|ogg|m4a)$/i.test(file.name);
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(file.name);

  const streamUrl = `http://localhost:3001/stream/${infoHash}/${file.index}`;

  const handlePlay = () => {
    if (isVideo) {
      onPlayVideo(streamUrl, file.name);
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 py-1.5 px-2 rounded hover:bg-gray-700">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <span className="text-gray-500">
          {isVideo ? '🎬' : isAudio ? '🎵' : isImage ? '🖼️' : '📄'}
        </span>
        <span className="text-sm text-gray-300 truncate" title={file.name}>
          {file.name}
        </span>
        <span className="text-xs text-gray-500 flex-shrink-0">
          {formatSize(file.size)}
        </span>
        {isVideo && (
          <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded">
            4K
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        {isVideo && (
          <button
            onClick={handlePlay}
            className="p-1.5 text-gray-400 hover:text-purple-400 hover:bg-purple-500/20 rounded transition-colors flex items-center gap-1"
            title="Play in built-in player"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6 4l9 6-9 6V4z" />
            </svg>
            <span className="text-xs">Play</span>
          </button>
        )}
        {isAudio && (
          <a
            href={streamUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-gray-400 hover:text-purple-400 rounded transition-colors"
            title="Stream audio"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6 4l9 6-9 6V4z" />
            </svg>
          </a>
        )}
        {isDone && (
          <a
            href={`http://localhost:3001/download/${infoHash}/${file.index}`}
            className="p-1.5 text-gray-400 hover:text-green-400 rounded transition-colors"
            title="Download"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </a>
        )}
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

function formatSpeed(bytes) {
  if (!bytes) return '0 B/s';
  const k = 1024;
  const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatTime(ms) {
  if (!ms || ms === Infinity) return '--';
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  }
  return `${seconds}s`;
}

export default TorrentCard;
