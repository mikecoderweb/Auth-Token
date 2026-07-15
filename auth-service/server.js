require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const requireAuth = require('./middleware/auth');
const { me } = require('./controllers/authController');

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true, 
  })
);

app.use('/auth', authRoutes);
app.use('/sessions', sessionRoutes);
app.get('/me', requireAuth, me);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`[server] Port ${PORT} da ishga tushdi`));
  })
  .catch((err) => {
    console.error('[db] Ulanishda xato:', err);
    process.exit(1);
  });

module.exports = app;
