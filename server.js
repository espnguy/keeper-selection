import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import keeperHandler from './api/keeper.js';
import adminHandler from './api/admin.js';
import adminPlayersHandler from './api/adminPlayers.js';
import optionsHandler from './api/options.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function asyncRoute(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (err) {
      console.error('Unhandled route error:', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error.' });
      }
    }
  };
}

app.all('/api/keeper', asyncRoute(keeperHandler));
app.all('/api/options', asyncRoute(optionsHandler));
app.all('/admin', asyncRoute(adminHandler));
app.all('/admin/players', asyncRoute(adminPlayersHandler));

app.use(express.static(join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
