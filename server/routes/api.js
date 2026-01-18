const express = require('express');
const multer = require('multer');

const router = express.Router();

// Configure multer for .torrent file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/x-bittorrent' || file.originalname.endsWith('.torrent')) {
      cb(null, true);
    } else {
      cb(new Error('Only .torrent files are allowed'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max
  }
});

// Add torrent via magnet link
router.post('/torrent/magnet', async (req, res) => {
  try {
    const { magnetUri } = req.body;

    if (!magnetUri) {
      return res.status(400).json({ error: 'Magnet URI is required' });
    }

    if (!magnetUri.startsWith('magnet:')) {
      return res.status(400).json({ error: 'Invalid magnet URI format' });
    }

    const torrentManager = req.app.get('torrentManager');
    const torrent = await torrentManager.addTorrent(magnetUri);

    res.json({ success: true, torrent });
  } catch (err) {
    console.error('Error adding magnet:', err);
    res.status(500).json({ error: err.message });
  }
});

// Add torrent via .torrent file upload
router.post('/torrent/file', upload.single('torrentFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Torrent file is required' });
    }

    const torrentManager = req.app.get('torrentManager');
    const torrent = await torrentManager.addTorrentFile(req.file.buffer, req.file.originalname);

    res.json({ success: true, torrent });
  } catch (err) {
    console.error('Error adding torrent file:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get all active torrents
router.get('/torrents', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    const torrents = torrentManager.getAllTorrents();
    res.json({ torrents });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get specific torrent
router.get('/torrent/:infoHash', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    const torrent = torrentManager.getTorrent(req.params.infoHash);

    if (!torrent) {
      return res.status(404).json({ error: 'Torrent not found' });
    }

    res.json({ torrent: torrentManager.formatTorrent(torrent) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get files in a torrent
router.get('/torrent/:infoHash/files', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    const torrent = torrentManager.getTorrent(req.params.infoHash);

    if (!torrent) {
      return res.status(404).json({ error: 'Torrent not found' });
    }

    const files = torrent.files.map((f, i) => ({
      index: i,
      name: f.name,
      size: f.length,
      path: f.path,
      progress: f.progress
    }));

    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Pause torrent
router.post('/torrent/:infoHash/pause', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    const success = torrentManager.pauseTorrent(req.params.infoHash);

    if (!success) {
      return res.status(404).json({ error: 'Torrent not found' });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Resume torrent
router.post('/torrent/:infoHash/resume', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    const success = torrentManager.resumeTorrent(req.params.infoHash);

    if (!success) {
      return res.status(404).json({ error: 'Torrent not found' });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove torrent
router.delete('/torrent/:infoHash', async (req, res) => {
  try {
    const deleteFiles = req.query.deleteFiles === 'true';
    const torrentManager = req.app.get('torrentManager');
    const success = await torrentManager.removeTorrent(req.params.infoHash, deleteFiles);

    if (!success) {
      return res.status(404).json({ error: 'Torrent not found' });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get download history
router.get('/history', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    const history = torrentManager.getHistory();
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Clear history
router.delete('/history', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    torrentManager.clearHistory();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const torrentManager = req.app.get('torrentManager');
    const stats = torrentManager.getStats();
    res.json({ stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
