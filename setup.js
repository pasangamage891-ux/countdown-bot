const fs = require('fs');
const { execSync } = require('child_process');

console.log('🚀 Starting A/L Countdown Bot Setup...\n');

// 1. package.json හදන්න
console.log('📦 Creating package.json...');
const packageJson = {
    name: "al-countdown-bot",
    version: "1.0.0",
    description: "G.C.E A/L 2027 Countdown Bot with SQLite",
    main: "index.js",
    scripts: {
        start: "node index.js",
        deploy: "node deploy-commands.js",
        setup: "node setup.js"
    },
    dependencies: {
        "discord.js": "^14.14.1",
        "dotenv": "^16.3.1",
        "sqlite3": "^5.1.6"
    }
};
fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
console.log('  ✅ package.json created');

// 2. .env.example හදන්න
console.log('📝 Creating .env.example...');
const envTemplate = `DISCORD_TOKEN=YOUR_BOT_TOKEN_HERE
CLIENT_ID=YOUR_CLIENT_ID_HERE
GUILD_ID=YOUR_GUILD_ID_HERE
ROLE_ID=YOUR_ROLE_ID_HERE`;
fs.writeFileSync('.env.example', envTemplate);
console.log('  ✅ .env.example created');

// 3. .gitignore හදන්න
console.log('📝 Creating .gitignore...');
const gitignore = `node_modules/
.env
database.sqlite
*.log
.DS_Store`;
fs.writeFileSync('.gitignore', gitignore);
console.log('  ✅ .gitignore created');

// 4. messages.json හදන්න
console.log('📝 Creating messages.json...');
const messages = {
    milestones: {
        "380": {
            title: "🚀 380 Days to Go!",
            motivation: "The journey begins! Start strong and stay consistent.",
            color: "#3498DB",
            tip: "Create a realistic study schedule from day one."
        },
        "300": {
            title: "📚 300 Days Left!",
            motivation: "Consistency is key. Every day you study is a step closer to success.",
            color: "#2ECC71",
            tip: "Divide your syllabus into manageable chunks."
        },
        "200": {
            title: "🎯 200 Days Remaining!",
            motivation: "You're halfway there! The effort you put in now will pay off.",
            color: "#F1C40F",
            tip: "Start solving past papers regularly."
        },
        "100": {
            title: "⚡ 100 Days to Go!",
            motivation: "The final stretch! Every second counts. Stay laser-focused!",
            color: "#E67E22",
            tip: "Practice mock exams under timed conditions."
        },
        "50": {
            title: "🔥 50 Days Left!",
            motivation: "Half a hundred days! You've come this far. Don't stop now!",
            color: "#E74C3C",
            tip: "Intensive revision mode: Focus on high-weightage topics."
        },
        "30": {
            title: "📖 30 Days Remaining!",
            motivation: "One month to go! The final sprint is on. Give it your all!",
            color: "#9B59B6",
            tip: "Revise everything at least twice."
        },
        "15": {
            title: "💪 15 Days to Go!",
            motivation: "Two weeks left! Stay calm, stay confident.",
            color: "#1ABC9C",
            tip: "Start getting proper sleep. Your brain needs rest."
        },
        "7": {
            title: "⚠️ 7 Days to Go!",
            motivation: "One week to the exam! This is the time to believe in yourself.",
            color: "#E74C3C",
            tip: "Focus on formulas, definitions, and key concepts."
        },
        "3": {
            title: "🎯 3 Days Left!",
            motivation: "72 hours to go! You're ready. Trust your preparation.",
            color: "#F39C12",
            tip: "Take it easy. Review your notes and relax."
        },
        "1": {
            title: "🌟 1 Day Left!",
            motivation: "Tomorrow is the big day! Get a good night's sleep!",
            color: "#00FF00",
            tip: "Eat well, sleep well, and believe in yourself! 💪"
        }
    },
    daily_tips: [
        "Start your day with the hardest subject first.",
        "Review yesterday's lessons before starting new topics.",
        "Take a 5-minute break every 45 minutes of study.",
        "Teach what you've learned to someone else.",
        "Practice one past paper question every morning.",
        "Write down 3 things you learned today.",
        "Stay hydrated and take short walks to refresh your mind.",
        "Focus on understanding concepts, not just memorizing.",
        "End your study session with a quick revision of key points.",
        "Progress, not perfection, is the goal."
    ]
};
fs.writeFileSync('messages.json', JSON.stringify(messages, null, 2));
console.log('  ✅ messages.json created');

// 5. Install dependencies
console.log('\n📦 Installing dependencies...');
try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('  ✅ Dependencies installed successfully!');
} catch (error) {
    console.log('  ❌ Failed to install dependencies. Please run: npm install');
}

// 6. SQLite database initialize කරන්න
console.log('\n🗄️ Initializing database...');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('database.sqlite');
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS users (user_id TEXT PRIMARY KEY, username TEXT, study_streak INTEGER DEFAULT 0, last_active DATE, total_days_studied INTEGER DEFAULT 0)`);
    db.run(`CREATE TABLE IF NOT EXISTS reminders (id INTEGER PRIMARY KEY AUTOINCREMENT, channel_id TEXT, role_id TEXT, enabled INTEGER DEFAULT 1)`);
    db.run(`CREATE TABLE IF NOT EXISTS milestones (milestone INTEGER PRIMARY KEY, notified INTEGER DEFAULT 0)`);
    console.log('  ✅ Database initialized: database.sqlite');
});
db.close();

console.log('\n✅ Setup completed successfully!');
console.log('\n📋 Next steps:');
console.log('  1. Copy .env.example to .env and fill in your credentials');
console.log('  2. Create the bot files (index.js, db.js, deploy-commands.js)');
console.log('  3. Run: node deploy-commands.js');
console.log('  4. Run: npm start');
console.log('\n🎯 Your bot is ready to go! 🚀');