const { REST, Routes } = require('discord.js');
require('dotenv').config();

const commands = [
    {
        name: 'al',
        description: '📊 Check remaining days for A/L 2027 exam'
    },
    {
        name: 'progress',
        description: '📈 Show your study progress with streak data'
    },
    {
        name: 'setreminder',
        description: '🔔 Set the channel for daily 6:00 AM reminders',
        options: [
            {
                name: 'channel',
                type: 7,
                description: 'Text channel for reminders',
                required: true
            }
        ]
    },
    {
        name: 'motivation',
        description: '💪 Get a random motivational message'
    },
    {
        name: 'examstats',
        description: '📊 Get detailed exam statistics'
    },
    {
        name: 'study',
        description: '📚 Mark today as a study day (track your streak!)'
    }
];

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log('🔄 Registering slash commands...');
        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: commands }
        );
        console.log('✅ Slash commands registered successfully!');
    } catch (error) {
        console.error('❌ Error:', error);
    }
})();