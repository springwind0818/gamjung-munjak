const { SlashCommandBuilder } = require('discord.js');
const { CHARACTERS, setCharacter } = require('../services/chiikawa');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('캐릭터')
    .setDescription('먼작귀 캐릭터를 선택합니다.')
    .addStringOption(opt =>
      opt
        .setName('이름')
        .setDescription('어떤 캐릭터로 바꿀까요?')
        .setRequired(true)
        .addChoices(
          { name: '치이카와', value: 'chiikawa' },
          { name: '하치와레', value: 'hachiware' },
          { name: '모몽가', value: 'momonga' }
        )
    ),

  async execute(interaction) {
    const key = interaction.options.getString('이름');
    setCharacter(interaction.guildId, key);
    const char = CHARACTERS[key];
    await interaction.reply(`이제 **${char.name}** ${char.emoji} 목소리로 말할게요!`);
  },
};
