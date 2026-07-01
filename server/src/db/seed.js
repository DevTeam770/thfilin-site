require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./connection');

function seedSuperUser() {
  const existing = db.prepare("SELECT id FROM users WHERE role = 'super'").get();
  if (existing) {
    console.log('Super user already exists, skipping seed.');
    return;
  }

  const username = process.env.SUPERUSER_USERNAME || 'admin';
  const password = process.env.SUPERUSER_PASSWORD || 'admin';
  const fullName = process.env.SUPERUSER_FULL_NAME || 'מנהל ראשי';
  const passwordHash = bcrypt.hashSync(password, 10);

  db.prepare(
    `INSERT INTO users (username, password_hash, full_name, role)
     VALUES (?, ?, ?, 'super')`
  ).run(username, passwordHash, fullName);

  console.log(`Super user created: username="${username}" (see server/.env to change credentials).`);
}

seedSuperUser();
