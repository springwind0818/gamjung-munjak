const { SlashCommandBuilder } = require('discord.js');
const voiceManager = require('../utils/voiceManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('tts')
    .setDescription('TTS 음성 채널 제어')
    .addSubcommand(sub =>
      sub.setName('시작').setDescription('음성채널에 입장하고 채팅을 읽기 시작합니다.')
    )
    .addSubcommand(sub =>
      sub.setName('중지').setDescription('음성채널에서 퇴장합니다.')
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === '시작') {
      if (!interaction.guildId) {
        return interaction.reply({ content: '서버 채널에서만 사용할 수 있어요!', ephemeral: true });
      }
      const guild = interaction.guild ?? await interaction.client.guilds.fetch(interaction.guildId);
      const member = await guild.members.fetch(interaction.user.id);
      const voiceChannel = member.voice?.channel;
      if (!voiceChannel) {
        return interaction.reply({ content: '먼저 음성채널에 입장해주세요! 🎙️', ephemeral: true });
      }

      await voiceManager.join(voiceChannel);
      const session = voiceManager.getSession(interaction.guildId);
      session.textChannelId = interaction.channelId;
      session.active = true;

      await interaction.reply('음성채널에 입장했어요! 이 채널의 채팅을 읽어드릴게요 🎙️\n(`/tts 중지` 로 퇴장할 수 있어요)');
    }

    if (sub === '중지') {
      if (!voiceManager.getSession(interaction.guildId)) {
        return interaction.reply({ content: '현재 음성채널에 없어요!', ephemeral: true });
      }
      voiceManager.leave(interaction.guildId);
      await interaction.reply('음성채널에서 퇴장했어요. 또 불러주세요! 👋');
    }
  },
};
