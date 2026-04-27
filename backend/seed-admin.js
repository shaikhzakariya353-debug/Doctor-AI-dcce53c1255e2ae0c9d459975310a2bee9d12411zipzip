// Seed (or update) the default admin user.
// Run with: node backend/seed-admin.js
import dotenv from 'dotenv';
dotenv.config();

import { query, pool } from './config.js';
import { hashPassword } from './utils/password.js';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@aidoctor.local';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@1234';
const ADMIN_NAME = 'AI Doctor Admin';

async function main() {
    const hashed = await hashPassword(ADMIN_PASSWORD);

    const { rows } = await query('SELECT id, is_admin FROM users WHERE email = $1', [ADMIN_EMAIL]);

    if (rows.length === 0) {
        await query(
            `INSERT INTO users (email, username, password_hash, full_name, age, phone, address,
                                is_active, is_admin)
             VALUES ($1, 'admin', $2, $3, 30, '0000000000', 'HQ', true, true)`,
            [ADMIN_EMAIL, hashed, ADMIN_NAME]
        );
        console.log(`✅ Admin user created: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
    } else {
        await query(
            `UPDATE users SET password_hash = $1, is_admin = true, is_active = true WHERE email = $2`,
            [hashed, ADMIN_EMAIL]
        );
        console.log(`✅ Admin user updated: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
    }

    await pool.end();
}

main().catch(err => {
    console.error('Seed admin failed:', err);
    process.exit(1);
});
