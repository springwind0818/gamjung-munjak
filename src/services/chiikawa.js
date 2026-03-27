// 먼작귀 캐릭터 데이터 정의

const CHARACTERS = {
  chiikawa: {
    name: '치이카와',
    // fish.audio 에서 목소리 모델 검색 후 ID를 여기에 입력하세요
    // 예시: 'a1b2c3d4e5f6...' (모델 페이지 URL 끝부분)
    fishModelId: 'a925441854154e229062cfafdda357ed',
    color: 0xFFB6C1,
    emoji: '🌸',
    comfortLines: [
      '...괜찮아요. 여기 있을게요.',
      '오늘 정말 많이 힘들었죠? 치이카와도 알아요...',
      '같이 있어줄게요. 혼자가 아니에요.',
      '잘 해낸 거예요. 정말로.',
      '...토닥토닥. 수고했어요.',
      '많이 지쳤죠? 이제 좀 쉬어요.',
      '울어도 괜찮아요. 다 들어줄게요.',
    ],
    dayLines: [
      '그랬구나... 많이 힘들었겠다.',
      '잘 들었어요. 정말 고생 많았어요.',
      '...같이 있어줄게요. 오늘 수고했어요.',
      '힘든 하루였군요. 내일은 더 좋을 거예요.',
      '...치이카와도 응원하고 있어요.',
    ],
    // 이미지 URL을 배열에 추가하세요
    // 예시: 'https://example.com/chiikawa1.png'
    images: [],
  },

  hachiware: {
    name: '하치와레',
    fishModelId: 'FISH_MODEL_ID_HERE',
    color: 0x87CEEB,
    emoji: '⭐',
    comfortLines: [
      '야, 괜찮아! 오늘 하루 진짜 고생했다!',
      '걱정 마! 하치와레가 옆에 있잖아~',
      '힘든 날도 있는 거야. 내일은 더 좋을 거야!',
      '충분히 잘하고 있어, 진짜로!',
      '나도 같이 있을게. 혼자 힘들어하지 마!',
      '잘 버텼어! 오늘 진짜 대단한 거야.',
      '힘내! 하치와레가 응원하고 있어!',
    ],
    dayLines: [
      '오, 그랬구나! 많이 고생했네!',
      '잘 들었어. 진짜 수고했다!',
      '같이 있어줄게, 걱정 마!',
      '힘든 하루였어도 잘 버텼잖아. 대단해!',
      '내일은 더 좋은 일이 생길 거야, 분명히!',
    ],
    images: [],
  },

  momonga: {
    name: '모몽가',
    fishModelId: 'FISH_MODEL_ID_HERE',
    color: 0x98FB98,
    emoji: '🌿',
    comfortLines: [
      '...뭐, 다 잘 될 거야.',
      '그럴 수도 있지. 너무 힘들게 생각하지 마.',
      '오늘은 그냥 쉬어. 내가 봐줄게.',
      '...수고했어. 정말로.',
      '뭐든 잘 될 거야. 느긋하게 가자.',
      '...괜찮아. 옆에 있을게.',
      '오늘 충분히 잘했어.',
    ],
    dayLines: [
      '...그랬구나. 많이 힘들었겠다.',
      '잘 들었어. 오늘은 쉬어.',
      '...괜찮아. 다 잘 될 거야.',
      '수고했어. 내일 또 생각하자.',
      '...같이 있어줄게.',
    ],
    images: [],
  },
};

// 서버별 선택된 캐릭터 저장
const guildCharacters = new Map();

function getCharacter(guildId) {
  const key = guildCharacters.get(guildId) || 'chiikawa';
  return CHARACTERS[key];
}

function setCharacter(guildId, characterKey) {
  if (!CHARACTERS[characterKey]) return false;
  guildCharacters.set(guildId, characterKey);
  return true;
}

function getRandomLine(lines) {
  return lines[Math.floor(Math.random() * lines.length)];
}

function getRandomImage(images) {
  if (!images || images.length === 0) return null;
  return images[Math.floor(Math.random() * images.length)];
}

module.exports = { CHARACTERS, getCharacter, setCharacter, getRandomLine, getRandomImage };
