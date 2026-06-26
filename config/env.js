const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'supersecret12345',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  DB_CONNECTION_STRING: process.env.DB_CONNECTION_STRING,
  // Add other needed env vars here
};
