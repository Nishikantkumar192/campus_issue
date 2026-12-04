const mongoose = require('mongoose');
const { env, validateEnv } = require('./env');

async function connectDB() {
  validateEnv();
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(env.mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
