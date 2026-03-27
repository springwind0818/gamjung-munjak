const axios = require('axios');

const FISH_API_URL = 'https://api.fish.audio/v1/tts';
const MAX_TEXT_LENGTH = 500;

async function generateTTS(text, modelId) {
  if (!process.env.FISH_AUDIO_API_KEY) {
    throw new Error('.env에 FISH_AUDIO_API_KEY가 없습니다.');
  }
  if (!modelId || modelId === 'FISH_MODEL_ID_HERE') {
    throw new Error('캐릭터 목소리 모델 ID가 설정되지 않았습니다. chiikawa.js를 확인하세요.');
  }

  const trimmed = text.slice(0, MAX_TEXT_LENGTH);

  const response = await axios.post(
    FISH_API_URL,
    {
      text: trimmed,
      reference_id: modelId,
      format: 'mp3',
      mp3_bitrate: 128,
      latency: 'normal',
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.FISH_AUDIO_API_KEY}`,
        'Content-Type': 'application/json',
      },
      responseType: 'arraybuffer',
      timeout: 15000,
    }
  );

  return Buffer.from(response.data);
}

module.exports = { generateTTS };
