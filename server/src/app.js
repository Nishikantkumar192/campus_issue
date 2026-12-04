const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'campuspulse-api',
    timestamp: new Date().toISOString(),
  });
});

module.exports = app;
