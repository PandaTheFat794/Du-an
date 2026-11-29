import { createDatabase, seedDatabase, DEFAULT_DB_PATH } from './db.js';

const db = createDatabase(DEFAULT_DB_PATH);
seedDatabase(db, true);
const counts = {
  users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
  batches: db.prepare('SELECT COUNT(*) AS c FROM supply_batches_qr').get().c,
  logs: db.prepare('SELECT COUNT(*) AS c FROM farming_logs').get().c,
  tickets: db.prepare('SELECT COUNT(*) AS c FROM expert_tickets').get().c,
};
db.close();
console.log(`Đã khôi phục sạch SQLite (${DEFAULT_DB_PATH}):`, counts);
