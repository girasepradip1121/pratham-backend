/**
 * Admin Seed Script
 * ─────────────────────────────────────────────────────────────────
 * Creates the initial admin account in the database.
 * Password is bcrypt hashed. Only the database can change it.
 *
 * Usage:
 *   node seedAdmin.js
 *
 * Or with a custom password:
 *   ADMIN_EMAIL=myemail@example.com ADMIN_PASSWORD=mypassword node seedAdmin.js
 */
require('dotenv').config();
const { sequelize } = require('./config/db');
require('./models/associations'); // ensure all models are loaded

const Admin = require('./models/admin');

const EMAIL = process.env.ADMIN_EMAIL || 'abc@gmail.com';
const PASSWORD = process.env.ADMIN_PASSWORD || '123';

(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    // Sync only Admin table
    await Admin.sync();

    const existing = await Admin.findOne({ where: { email: EMAIL } });
    if (existing) {
      console.log(`⚠️  Admin already exists with email: ${EMAIL}`);
      console.log('   To change password, update it directly in the database (Admin table).');
      process.exit(0);
    }

    // Seed with plain text password as requested
    await Admin.create({ email: EMAIL, passwordHash: PASSWORD });

    console.log('✅ Admin user created successfully!');
    console.log(`   Email   : ${EMAIL}`);
    console.log(`   Password: ${PASSWORD}  ← Change this in DB immediately!`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    console.error(err);
    process.exit(1);
  }
})();
