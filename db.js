const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS users (user_id TEXT PRIMARY KEY, username TEXT, study_streak INTEGER DEFAULT 0, last_active DATE, total_days_studied INTEGER DEFAULT 0)`);
    db.run(`CREATE TABLE IF NOT EXISTS reminders (id INTEGER PRIMARY KEY AUTOINCREMENT, channel_id TEXT, role_id TEXT, enabled INTEGER DEFAULT 1)`);
    db.run(`CREATE TABLE IF NOT EXISTS milestones (milestone INTEGER PRIMARY KEY, notified INTEGER DEFAULT 0)`);
    console.log('✅ SQLite Database initialized!');
});

const dbHelpers = {
    getSetting: (key) => {
        return new Promise((resolve, reject) => {
            db.get('SELECT value FROM settings WHERE key = ?', [key], (err, row) => {
                if (err) reject(err);
                resolve(row ? row.value : null);
            });
        });
    },
    setSetting: (key, value) => {
        return new Promise((resolve, reject) => {
            db.run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value], (err) => {
                if (err) reject(err);
                resolve();
            });
        });
    },
    updateUserStreak: (userId, username) => {
        const today = new Date().toISOString().split('T')[0];
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM users WHERE user_id = ?', [userId], (err, row) => {
                if (err) reject(err);
                if (row) {
                    const lastActive = row.last_active;
                    const streak = row.study_streak;
                    const total = row.total_days_studied;
                    let newStreak = streak;
                    if (lastActive === today) {
                        resolve({ streak: streak, total: total });
                    } else if (lastActive === new Date(Date.now() - 86400000).toISOString().split('T')[0]) {
                        newStreak = streak + 1;
                    } else {
                        newStreak = 1;
                    }
                    db.run(
                        'UPDATE users SET username = ?, study_streak = ?, last_active = ?, total_days_studied = total_days_studied + 1 WHERE user_id = ?',
                        [username, newStreak, today, userId],
                        (err) => {
                            if (err) reject(err);
                            resolve({ streak: newStreak, total: total + 1 });
                        }
                    );
                } else {
                    db.run(
                        'INSERT INTO users (user_id, username, study_streak, last_active, total_days_studied) VALUES (?, ?, ?, ?, ?)',
                        [userId, username, 1, today, 1],
                        (err) => {
                            if (err) reject(err);
                            resolve({ streak: 1, total: 1 });
                        }
                    );
                }
            });
        });
    },
    isMilestoneNotified: (milestone) => {
        return new Promise((resolve, reject) => {
            db.get('SELECT notified FROM milestones WHERE milestone = ?', [milestone], (err, row) => {
                if (err) reject(err);
                resolve(row ? row.notified === 1 : false);
            });
        });
    },
    markMilestoneNotified: (milestone) => {
        return new Promise((resolve, reject) => {
            db.run('INSERT OR REPLACE INTO milestones (milestone, notified) VALUES (?, ?)', [milestone, 1], (err) => {
                if (err) reject(err);
                resolve();
            });
        });
    },
    setReminderChannel: (channelId, roleId) => {
        return new Promise((resolve, reject) => {
            db.run('INSERT OR REPLACE INTO reminders (id, channel_id, role_id, enabled) VALUES (?, ?, ?, ?)',
                [1, channelId, roleId, 1],
                (err) => {
                    if (err) reject(err);
                    resolve();
                }
            );
        });
    },
    getReminderChannel: () => {
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM reminders WHERE id = 1', (err, row) => {
                if (err) reject(err);
                resolve(row);
            });
        });
    }
};

module.exports = { db, dbHelpers };