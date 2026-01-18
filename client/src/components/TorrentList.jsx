import TorrentCard from './TorrentCard';

function TorrentList({ torrents, onPause, onResume, onRemove }) {
  if (torrents.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
        <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
        </svg>
        <h3 className="text-lg font-medium text-gray-400 mb-2">No Active Downloads</h3>
        <p className="text-sm text-gray-500">
          Add a torrent using a magnet link or upload a .torrent file
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {torrents.map((torrent) => (
        <TorrentCard
          key={torrent.infoHash}
          torrent={torrent}
          onPause={onPause}
          onResume={onResume}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}

export default TorrentList;
