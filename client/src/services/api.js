import axios from 'axios';

const API_BASE = 'http://localhost:3001/api';

const client = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  async addMagnet(magnetUri) {
    const response = await client.post('/torrent/magnet', { magnetUri });
    return response.data;
  },

  async uploadTorrentFile(file) {
    const formData = new FormData();
    formData.append('torrentFile', file);

    const response = await client.post('/torrent/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async getTorrents() {
    const response = await client.get('/torrents');
    return response.data;
  },

  async getTorrent(infoHash) {
    const response = await client.get(`/torrent/${infoHash}`);
    return response.data;
  },

  async getTorrentFiles(infoHash) {
    const response = await client.get(`/torrent/${infoHash}/files`);
    return response.data;
  },

  async pauseTorrent(infoHash) {
    const response = await client.post(`/torrent/${infoHash}/pause`);
    return response.data;
  },

  async resumeTorrent(infoHash) {
    const response = await client.post(`/torrent/${infoHash}/resume`);
    return response.data;
  },

  async removeTorrent(infoHash, deleteFiles = false) {
    const response = await client.delete(`/torrent/${infoHash}`, {
      params: { deleteFiles },
    });
    return response.data;
  },

  async getHistory() {
    const response = await client.get('/history');
    return response.data;
  },

  async clearHistory() {
    const response = await client.delete('/history');
    return response.data;
  },

  async getStats() {
    const response = await client.get('/stats');
    return response.data;
  },
};
