const { Client, GatewayIntentBits, EmbedBuilder, ActivityType } = require('discord.js');
const fs = require('fs');
require('dotenv').config();
const { db, dbHelpers } = require('./db');

const messages = JSON.parse(fs.readFileSync('./messages.json', 'utf8'));

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const AL_DATE = new Date('2027-08-01T00:00:00+05:30');
const MILESTONES = [380, 300, 200, 100, 50, 30, 15, 7, 3, 1];
const ROLE_ID = process.env.ROLE_ID;

async function sendMessageWithRole(channel, embed, extraMessage = '') {
    if (!channel) return;
    const roleTag = `<@&${ROLE_ID}>`;
    let content = `${roleTag}`;
    if (extraMessage) {
        content += ` ${extraMessage}`;
    }
    await channel.send({ content, embeds: [embed] });
}

function generateCountdownEmbed() {
    const now = new Date();
    const diff = AL_DATE - now;
    if (diff < 0) {
        return new EmbedBuilder()
            .setTitle('🎓 G.C.E. A/L 2027 - Completed!')
            .setDescription('🎉 Congratulations! Your hard work paid off!')
            .setColor('#00FF00')
            .setTimestamp();
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const tip = messages.daily_tips[Math.floor(Math.random() * messages.daily_tips.length)];
    return new EmbedBuilder()
        .setTitle('🎓 G.C.E. A/L 2027 Countdown')
        .setDescription(`📅 **Exam Date:** 1 August 2027`)
        .setColor('#00AEFF')
        .addFields(
            { name: '⏳ Days Remaining', value: `**${days}** days`, inline: true },
            { name: '📆 Weeks', value: `**${weeks}** weeks`, inline: true },
            { name: '🗓️ Months', value: `**${months}** months`, inline: true },
            { name: '⏰ Exact Time Left', value: `**${hours}h ${minutes}m**`, inline: false },
            { name: '📚 Today\'s Study Tip', value: tip, inline: false }
        )
        .setFooter({ text: '💙 Stay consistent. Small progress every day leads to big success!' })
        .setTimestamp();
}

async function generateProgressEmbed(userId, username) {
    const now = new Date();
    const diff = AL_DATE - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const userData = await dbHelpers.updateUserStreak(userId, username);
    const totalDays = 730;
    const completed = Math.max(0, totalDays - days);
    const progress = Math.min(100, Math.floor((completed / totalDays) * 100));
    const filled = Math.floor(progress / 5);
    const empty = 20 - filled;
    const progressBar = '█'.repeat(filled) + '░'.repeat(empty);
    let status = '🔴 Just Started';
    if (progress >= 90) status = '🌟 Almost There!';
    else if (progress >= 70) status = '💪 Going Strong!';
    else if (progress >= 50) status = '⚡ Halfway There!';
    else if (progress >= 30) status = '📚 Making Progress!';
    else if (progress >= 10) status = '🌱 Getting Started';
    return new EmbedBuilder()
        .setTitle('📈 Your A/L Preparation Progress')
        .setDescription(`**${progress}%** Complete - ${status}`)
        .setColor('#9B59B6')
        .addFields(
            { name: '📊 Progress Bar', value: `\`${progressBar}\``, inline: false },
            { name: '🔥 Study Streak', value: `**${userData.streak}** days in a row!`, inline: true },
            { name: '📅 Total Study Days', value: `**${userData.total}** days`, inline: true },
            { name: '📅 Days Remaining', value: `**${days}** days`, inline: true }
        )
        .setFooter({ text: '💪 Keep going! Every day counts!' })
        .setTimestamp();
}

async function sendMilestoneNotification(milestone) {
    const reminderData = await dbHelpers.getReminderChannel();
    if (!reminderData) return;
    const channel = client.channels.cache.get(reminderData.channel_id);
    if (!channel) return;
    const data = messages.milestones[milestone.toString()];
    if (!data) return;
    const embed = new EmbedBuilder()
        .setTitle(data.title)
        .setDescription(data.motivation)
        .setColor(data.color)
        .addFields(
            { name: '💡 Tip for Today', value: data.tip, inline: false },
            { name: '📅 Exam Date', value: '1 August 2027', inline: true },
            { name: '⏳ Days Remaining', value: `**${milestone}** days`, inline: true }
        )
        .setFooter({ text: '💙 You are capable of amazing things. Stay focused!' })
        .setTimestamp();
    await sendMessageWithRole(channel, embed, '⚠️ **Special Milestone Alert!** Keep pushing forward! 💪');
}

async function sendDailyReminder() {
    const now = new Date();
    const sriLankaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Colombo' }));
    if (sriLankaTime.getHours() === 6 && sriLankaTime.getMinutes() === 0) {
        const diff = AL_DATE - now;
        if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const tip = messages.daily_tips[Math.floor(Math.random() * messages.daily_tips.length)];
            const reminderData = await dbHelpers.getReminderChannel();
            if (!reminderData) return;
            const channel = client.channels.cache.get(reminderData.channel_id);
            if (!channel) return;
            const embed = new EmbedBuilder()
                .setTitle('🌅 Good Morning, Scholar!')
                .setDescription(`📅 **${days}** days until G.C.E. A/L 2027`)
                .setColor('#FFA500')
                .addFields(
                    { name: '📚 Today\'s Motivation', value: 'Small progress every day leads to big success. Stay consistent! 💪', inline: false },
                    { name: '💡 Study Tip', value: tip, inline: false },
                    { name: '🎯 Daily Goal', value: 'Revise one subject and practice past papers.', inline: false }
                )
                .setFooter({ text: '💙 Have a productive study day!' })
                .setTimestamp();
            await sendMessageWithRole(channel, embed);
            console.log(`✅ Daily reminder sent: ${days} days remaining`);
        }
    }
}

async function checkMilestones() {
    const now = new Date();
    const diff = AL_DATE - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    for (const milestone of MILESTONES) {
        if (days === milestone) {
            const notified = await dbHelpers.isMilestoneNotified(milestone);
            if (!notified) {
                await sendMilestoneNotification(milestone);
                await dbHelpers.markMilestoneNotified(milestone);
                console.log(`🎯 Milestone notification sent: ${milestone} days remaining`);
                break;
            }
        }
    }
}

function getRandomMotivation() {
    const keys = Object.keys(messages.milestones);
    const randomKey = keys[Math.floor(Math.random() * keys.length)];
    return messages.milestones[randomKey];
}

function updateStatus() {
    const now = new Date();
    const diff = AL_DATE - now;
    if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        client.user.setActivity(`${days} days to A/L`, { type: ActivityType.Watching });
    }
}

client.once('ready', async () => {
    console.log(`✅ ${client.user.tag} logged in successfully!`);
    console.log(`📅 A/L Exam: 1 August 2027`);
    const reminderData = await dbHelpers.getReminderChannel();
    if (reminderData) {
        console.log(`📢 Reminder Channel: ${reminderData.channel_id}`);
    }
    updateStatus();
    setInterval(updateStatus, 60000);
    setInterval(sendDailyReminder, 60000);
    setInterval(checkMilestones, 3600000);
});

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    const { commandName } = interaction;

    switch (commandName) {
        case 'al': {
            const embed = generateCountdownEmbed();
            await interaction.reply({ embeds: [embed] });
            break;
        }
        case 'progress': {
            const userId = interaction.user.id;
            const username = interaction.user.username;
            const embed = await generateProgressEmbed(userId, username);
            await interaction.reply({ embeds: [embed] });
            break;
        }
        case 'setreminder': {
            const channel = interaction.options.getChannel('channel');
            if (channel.type !== 0) {
                return interaction.reply('❌ Please select a text channel!');
            }
            await dbHelpers.setReminderChannel(channel.id, ROLE_ID);
            await interaction.reply(`✅ Daily reminders will be sent to ${channel.toString()} every morning at **6:00 AM Sri Lanka Time** with @CountDown tag!`);
            break;
        }
        case 'motivation': {
            const mot = getRandomMotivation();
            const embed = new EmbedBuilder()
                .setTitle('💪 Daily Motivation')
                .setDescription(mot.motivation)
                .setColor(mot.color)
                .addFields({ name: '💡 Quick Tip', value: mot.tip, inline: false })
                .setFooter({ text: '💙 Stay strong! You can achieve anything!' })
                .setTimestamp();
            await interaction.reply({ embeds: [embed] });
            break;
        }
        case 'examstats': {
            const now = new Date();
            const diff = AL_DATE - now;
            if (diff > 0) {
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const weeks = Math.floor(days / 7);
                const months = Math.floor(days / 30);
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const embed = new EmbedBuilder()
                    .setTitle('📊 A/L 2027 - Detailed Statistics')
                    .setColor('#00AEFF')
                    .addFields(
                        { name: '📅 Months', value: `**${months}** months`, inline: true },
                        { name: '📆 Weeks', value: `**${weeks}** weeks`, inline: true },
                        { name: '⏳ Days', value: `**${days}** days`, inline: true },
                        { name: '⏰ Hours', value: `**${hours}** hours`, inline: true },
                        { name: '🕐 Minutes', value: `**${minutes}** minutes`, inline: true },
                        { name: '📅 Exam Date', value: '1 August 2027', inline: false }
                    )
                    .setFooter({ text: '💙 Every second counts! Stay focused.' })
                    .setTimestamp();
                await interaction.reply({ embeds: [statsEmbed] });
            }
            break;
        }
        case 'study': {
            const userId = interaction.user.id;
            const username = interaction.user.username;
            const data = await dbHelpers.updateUserStreak(userId, username);
            const embed = new EmbedBuilder()
                .setTitle('📚 Study Session Logged!')
                .setDescription(`✅ You have successfully logged today's study session!`)
                .setColor('#00FF00')
                .addFields(
                    { name: '🔥 Current Streak', value: `**${data.streak}** days in a row!`, inline: true },
                    { name: '📅 Total Study Days', value: `**${data.total}** days`, inline: true },
                    { name: '💪 Motivation', value: 'Keep going! Every day counts!', inline: false }
                )
                .setFooter({ text: '💙 Stay consistent!' })
                .setTimestamp();
            await interaction.reply({ embeds: [embed] });
            break;
        }
    }
});

client.login(process.env.DISCORD_TOKEN);