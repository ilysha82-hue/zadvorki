// Выдать или снять права админа (редактор карты): node server/admin.js <логин> [off]
// После этого перезапустить сервер: права читаются при запуске.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = new DatabaseSync(process.env.DB || path.join(ROOT, 'data', 'zadvorki.sqlite'));
const [login, off] = process.argv.slice(2);
if (!login) { console.log(db.prepare('SELECT id, login, admin FROM users ORDER BY id').all()); process.exit(0); }
const r = db.prepare('UPDATE users SET admin = ? WHERE key = ?').run(off === 'off' ? 0 : 1, login.toLowerCase());
console.log(r.changes ? `${login}: admin = ${off === 'off' ? 0 : 1}` : `нет игрока ${login}`);
