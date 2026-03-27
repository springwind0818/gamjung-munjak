require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const voiceManager = require('./src/utils/voiceManager');
const { getCharacter } = require('./src/services/chiikawa');
const { generateTTS } = require('./src/services/ttsService');

// 명령어 로드
const commands = new Collection();
const commandFiles = [
  require('./src/commands/tts'),
  require('./src/commands/위로해줘'),
  require('./src/commands/오늘하루'),
  require('./src/commands/캐릭터'),
];
commandFiles.forEach(cmd => commands.set(cmd.data.name, cmd));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// 봇 준비 완료
client.once('clientReady', async () => {
  console.log(`✅ ${client.user.tag} 온라인!`);

  // 슬래시 명령어 전체 등록 (글로벌)
  await client.application.commands.set(commandFiles.map(c => c.data.toJSON()));
  console.log('✅ 슬래시 명령어 등록 완료!');
});

// 슬래시 명령어 처리
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`[명령어 오류] ${interaction.commandName}:`, error);
    const errMsg = { content: '오류가 발생했어요. 잠시 후 다시 시도해주세요.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(errMsg);
    } else {
      await interaction.reply(errMsg);
    }
  }
});

// 채팅 자동 TTS 읽기
client.on('messageCreate', async message => {
  // 봇 메시지, 명령어 무시
  if (message.author.bot) return;
  if (message.content.startsWith('/')) return;

  // TTS 세션 활성화 확인
  if (!voiceManager.isActive(message.guildId)) return;

  const session = voiceManager.getSession(message.guildId);
  // 지정된 텍스트 채널인지 확인
  if (!session || session.textChannelId !== message.channelId) return;

  const character = getCharacter(message.guildId);
  // 모델 ID가 설정되지 않으면 TTS 건너뜀
  if (character.fishModelId === 'FISH_MODEL_ID_HERE') return;

  try {
    const audio = await generateTTS(message.content, character.fishModelId);
    await voiceManager.playAudio(message.guildId, audio);
  } catch (error) {
    console.error('[자동 TTS 오류]', error.message);
  }
});

client.login(process.env.DISCORD_TOKEN);
