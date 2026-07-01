require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

require('./db/connection');
require('./db/seed');

const { startCronJobs } = require('./services/cronJobs');

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const roomsRoutes = require('./routes/rooms');
const availabilityRoutes = require('./routes/availability');
const requestsRoutes = require('./routes/requests');
const statsRoutes = require('./routes/stats');
const updatesRoutes = require('./routes/updates');
const prizesRoutes = require('./routes/prizes');
const pushRoutes = require('./routes/push');

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/updates', updatesRoutes);
app.use('/api/prizes', prizesRoutes);
app.use('/api/push', pushRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'שגיאת שרת פנימית' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  startCronJobs();
});
