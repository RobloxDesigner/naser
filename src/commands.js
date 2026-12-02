const { SlashCommandBuilder } = require('discord.js');

module.exports = [
  {
    data: new SlashCommandBuilder().setName('ping').setDescription('Check if Naser Bot is online'),
    async execute(interaction) {
      await interaction.reply(`Pong! ${interaction.client.ws.ping}ms`);
    },
  },
  {
    data: new SlashCommandBuilder().setName('website').setDescription('Get the Naser website link'),
    async execute(interaction) {
      await interaction.reply('https://naser.trade/');
    },
  },
];
