const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getCharacter, getRandomLine, getRandomImage } = require('../services/chiikawa');
const { generateTTS } = require('../services/ttsService');
const voiceManager = require('../utils/voiceManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('위로해줘')
    .setDescription('먼작귀 캐릭터가 따뜻하게 위로해줍니다.'),

  async execute(interaction) {
    await interaction.deferReply();

    const character = getCharacter(interaction.guildId);
    const line = getRandomLine(character.comfortLines);
    const image = getRandomImage(character.images);

    const embed = new EmbedBuilder()
      .setColor(character.color)
      .setTitle(`${character.emoji} ${character.name}가 말해줘요`)
      .setDescription(`**"${line}"**`)
      .setFooter({ text: '먼작귀 봇 🌸' });

    if (image) embed.setImage(image);

    await interaction.editReply({ embeds: [embed] });

    // 음성채널 세션이 있으면 TTS 재생
    const session = voiceManager.getSession(interaction.guildId);
    if (session && character.fishModelId !== 'FISH_MODEL_ID_HERE') {
      try {
        const audio = await generateTTS(line, character.fishModelId);
        await voiceManager.playAudio(interaction.guildId, audio);
      } catch (e) {
        console.error('[TTS 오류]', e.message);
      }
    }
  },
};
