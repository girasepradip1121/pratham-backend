const { sequelize, connectDB } = require('./config/db');

async function check() {
  console.log('Testing connection...');
  try {
    await connectDB();
    console.log('Running simple query...');
    const result = await sequelize.query('SELECT 1 + 1 AS result');
    console.log('Result:', result);
    process.exit(0);
  } catch (err) {
    console.error('DB check failed:', err);
    process.exit(1);
  }
}

check();
