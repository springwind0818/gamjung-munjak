const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getCharacter, getRandomLine, getRandomImage } = require('../services/chiikawa');
const { generateTTS } = require('../services/ttsService');
const voiceManager = require('../utils/voiceManager');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('오늘하루')
    .setDescription('오늘 하루 어땠는지 먼작귀에게 들려주세요.')
    .addStringOption(opt =>
      opt
        .setName('내용')
        .setDescription('오늘 어땠나요? 자유롭게 적어주세요.')
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    const content = interaction.options.getString('내용');
    const character = getCharacter(interaction.guildId);
    const response = getRandomLine(character.dayLines);
    const image = getRandomImage(character.images);

    const embed = new EmbedBuilder()
      .setColor(character.color)
      .setTitle(`${character.emoji} ${character.name}가 들어줄게요`)
      .addFields(
        { name: '오늘 하루', value: content },
        { name: `${character.name}의 말`, value: `**"${response}"**` }
      )
      .setFooter({ text: '먼작귀 봇 🌸' });

    if (image) embed.setImage(image);

    await interaction.editReply({ embeds: [embed] });

    const session = voiceManager.getSession(interaction.guildId);
    if (session && character.fishModelId !== 'FISH_MODEL_ID_HERE') {
      try {
        const audio = await generateTTS(response, character.fishModelId);
        await voiceManager.playAudio(interaction.guildId, audio);
      } catch (e) {
        console.error('[TTS 오류]', e.message);
      }
    }
  },
};
