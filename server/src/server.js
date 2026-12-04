const { env } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`CampusPulse API listening on port ${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
