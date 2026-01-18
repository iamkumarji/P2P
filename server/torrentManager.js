const WebTorrent = require('webtorrent');
const fs = require('fs');
const path = require('path');

const HISTORY_FILE = 'history.json';

class TorrentManager {
  constructor(downloadPath, io) {
    this.client = new WebTorrent();
    this.downloadPath = downloadPath;
    this.io = io;
    this.torrents = new Map();
    this.history = this.loadHistory();

    // Ensure download directory exists
    if (!fs.existsSync(downloadPath)) {
      fs.mkdirSync(downloadPath, { recursive: true });
    }

    // Setup client error handling
    this.client.on('error', (err) => {
      console.error('WebTorrent client error:', err);
      this.io.emit('client:error', { message: err.message });
    });
  }

  loadHistory() {
    const historyPath = path.join(this.downloadPath, '..', HISTORY_FILE);
    try {
      if (fs.existsSync(historyPath)) {
        return JSON.parse(fs.readFileSync(historyPath, 'utf-8'));
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    }
    return [];
  }

  saveHistory() {
    const historyPath = path.join(this.downloadPath, '..', HISTORY_FILE);
    try {
      fs.writeFileSync(historyPath, JSON.stringify(this.history, null, 2));
    } catch (err) {
      console.error('Failed to save history:', err);
    }
  }

  addTorrent(torrentId, options = {}) {
    return new Promise((resolve, reject) => {
      // Check if torrent already exists
      const existingTorrent = this.client.get(torrentId);
      if (existingTorrent) {
        resolve(this.formatTorrent(existingTorrent));
        return;
      }

      const addOptions = {
        path: this.downloadPath,
        ...options
      };

      const torrent = this.client.add(torrentId, addOptions);

      torrent.on('ready', () => {
        console.log(`Torrent added: ${torrent.name} (${torrent.infoHash})`);

        this.torrents.set(torrent.infoHash, {
          paused: false,
          addedAt: new Date().toISOString()
        });

        // Emit torrent added event
        this.io.emit('torrent:added', this.formatTorrent(torrent));

        // Setup progress tracking
        const progressInterval = setInterval(() => {
          if (torrent.destroyed) {
            clearInterval(progressInterval);
            return;
          }

          const meta = this.torrents.get(torrent.infoHash);
          if (meta && !meta.paused) {
            this.io.emit('torrent:progress', {
              infoHash: torrent.infoHash,
              progress: torrent.progress,
              downloadSpeed: torrent.downloadSpeed,
              uploadSpeed: torrent.uploadSpeed,
              downloaded: torrent.downloaded,
              uploaded: torrent.uploaded,
              numPeers: torrent.numPeers,
              timeRemaining: torrent.timeRemaining,
              ratio: torrent.ratio
            });
          }
        }, 1000);

        // Handle torrent completion
        torrent.on('done', () => {
          console.log(`Torrent completed: ${torrent.name}`);

          // Add to history
          const historyEntry = {
            infoHash: torrent.infoHash,
            name: torrent.name,
            size: torrent.length,
            files: torrent.files.map((f, i) => ({
              index: i,
              name: f.name,
              size: f.length,
              path: f.path
            })),
            completedAt: new Date().toISOString(),
            addedAt: this.torrents.get(torrent.infoHash)?.addedAt
          };
          this.history.unshift(historyEntry);
          this.saveHistory();

          this.io.emit('torrent:done', this.formatTorrent(torrent));
        });

        resolve(this.formatTorrent(torrent));
      });

      // Handle errors
      torrent.on('error', (err) => {
        console.error(`Torrent error:`, err);
        this.io.emit('torrent:error', {
          infoHash: torrent.infoHash,
          message: err.message
        });
        reject(err);
      });

      // Handle warnings
      torrent.on('warning', (warn) => {
        console.warn(`Torrent warning:`, warn);
      });

      // Timeout for metadata fetch
      setTimeout(() => {
        if (!torrent.ready && !torrent.destroyed) {
          console.log('Still fetching metadata...');
        }
      }, 10000);
    });
  }

  addTorrentFile(fileBuffer, filename) {
    return this.addTorrent(fileBuffer);
  }

  pauseTorrent(infoHash) {
    const torrent = this.client.get(infoHash);
    if (!torrent) return false;

    const meta = this.torrents.get(infoHash);
    if (meta) {
      meta.paused = true;
    }

    torrent.pause();
    this.io.emit('torrent:paused', { infoHash });
    return true;
  }

  resumeTorrent(infoHash) {
    const torrent = this.client.get(infoHash);
    if (!torrent) return false;

    const meta = this.torrents.get(infoHash);
    if (meta) {
      meta.paused = false;
    }

    torrent.resume();
    this.io.emit('torrent:resumed', { infoHash });
    return true;
  }

  removeTorrent(infoHash, deleteFiles = false) {
    return new Promise((resolve, reject) => {
      const torrent = this.client.get(infoHash);
      if (!torrent) {
        resolve(false);
        return;
      }

      torrent.destroy({ destroyStore: deleteFiles }, (err) => {
        if (err) {
          reject(err);
          return;
        }
        this.torrents.delete(infoHash);
        this.io.emit('torrent:removed', { infoHash });
        resolve(true);
      });
    });
  }

  getTorrent(infoHash) {
    return this.client.get(infoHash);
  }

  getAllTorrents() {
    return this.client.torrents.map(t => this.formatTorrent(t));
  }

  getHistory() {
    return this.history;
  }

  clearHistory() {
    this.history = [];
    this.saveHistory();
  }

  formatTorrent(torrent) {
    const meta = this.torrents.get(torrent.infoHash) || {};
    return {
      infoHash: torrent.infoHash,
      name: torrent.name,
      size: torrent.length,
      progress: torrent.progress,
      downloadSpeed: torrent.downloadSpeed,
      uploadSpeed: torrent.uploadSpeed,
      downloaded: torrent.downloaded,
      uploaded: torrent.uploaded,
      numPeers: torrent.numPeers,
      timeRemaining: torrent.timeRemaining,
      ratio: torrent.ratio,
      paused: meta.paused || false,
      done: torrent.done,
      ready: torrent.ready,
      files: torrent.files ? torrent.files.map((f, i) => ({
        index: i,
        name: f.name,
        size: f.length,
        path: f.path,
        progress: f.progress
      })) : [],
      addedAt: meta.addedAt
    };
  }

  getStats() {
    return {
      totalDownloadSpeed: this.client.downloadSpeed,
      totalUploadSpeed: this.client.uploadSpeed,
      totalProgress: this.client.progress,
      activeTorrents: this.client.torrents.length,
      ratio: this.client.ratio
    };
  }
}

module.exports = { TorrentManager };
