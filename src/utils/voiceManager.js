const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
} = require('@discordjs/voice');
const { Readable } = require('stream');

// 서버별 음성 세션 저장 { guildId -> session }
const sessions = new Map();

async function join(voiceChannel) {
  // 이미 연결된 경우 기존 연결 정리
  if (sessions.has(voiceChannel.guild.id)) {
    sessions.get(voiceChannel.guild.id).connection.destroy();
  }

  const connection = joinVoiceChannel({
    channelId: voiceChannel.id,
    guildId: voiceChannel.guild.id,
    adapterCreator: voiceChannel.guild.voiceAdapterCreator,
  });

  const player = createAudioPlayer();
  connection.subscribe(player);

  const queue = [];
  let isPlaying = false;

  function playNext() {
    if (isPlaying || queue.length === 0) return;
    isPlaying = true;

    const buffer = queue.shift();
    const stream = Readable.from(buffer);
    const resource = createAudioResource(stream);
    player.play(resource);

    player.once(AudioPlayerStatus.Idle, () => {
      isPlaying = false;
      playNext();
    });
  }

  const session = {
    connection,
    player,
    queue,
    playNext,
    textChannelId: null,
    active: false,
  };

  sessions.set(voiceChannel.guild.id, session);
  return session;
}

function getSession(guildId) {
  return sessions.get(guildId) || null;
}

function isActive(guildId) {
  const s = sessions.get(guildId);
  return s ? s.active : false;
}

async function playAudio(guildId, audioBuffer) {
  const session = sessions.get(guildId);
  if (!session) return;
  session.queue.push(audioBuffer);
  session.playNext();
}

function leave(guildId) {
  const session = sessions.get(guildId);
  if (!session) return;
  session.connection.destroy();
  sessions.delete(guildId);
}

module.exports = { join, getSession, isActive, playAudio, leave };
