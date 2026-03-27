# 먼작귀 디스코드 봇 - 치이카와 TTS 구현 계획

## 개요

먼작귀 캐릭터(치이카와, 하치와레, 모몽가)의 목소리로 TTS를 재생하고,
위로/하루 일과 명령어에 캐릭터 이미지 + TTS 응답을 추가하는 봇.

---

## 최종 기능 목록

| 기능 | 명령어/트리거 | 설명 |
|------|-------------|------|
| 채팅 TTS 읽기 | `/tts 시작` | 봇이 음성채널 입장, 이후 채팅 자동 읽기 |
| TTS 중지 | `/tts 중지` | 봇 음성채널 퇴장 |
| 캐릭터 전환 | `/캐릭터 [이름]` | 치이카와/하치와레/모몽가 목소리 전환 |
| 위로해줘 | `/위로해줘` | 랜덤 캐릭터 이미지 + 따뜻한 위로 텍스트 + TTS |
| 오늘하루 | `/오늘하루 [내용]` | 하루 이야기를 들어주고 공감 답변 + TTS |

---

## 기술 스택

```
discord.js v14          - 봇 프레임워크
@discordjs/voice        - 음성채널 접속/재생
@discordjs/opus         - 오디오 인코딩
ffmpeg-static           - 오디오 스트리밍
axios                   - TTS API HTTP 요청
dotenv                  - 환경변수 관리
```

### TTS API 선택: Fish Audio (권장) vs MiniMax

#### Fish Audio (추천)
- 커뮤니티에 치이카와 계열 애니 목소리 모델 존재 가능
- 목소리 모델 ID만 바꾸면 다른 캐릭터로 전환 가능
- 한국어/일본어 모두 지원
- API: `POST https://api.fish.audio/v1/tts`
- 요금: 무료 크레딧 제공 후 유료

#### MiniMax
- 프리셋 목소리 품질이 안정적
- 한국어 TTS 품질 우수
- API: `POST https://api.minimaxi.chat/v1/t2a_v2`
- 요금: 무료 크레딧 있음

> **전략**: Fish Audio 우선 시도, 원하는 캐릭터 목소리 모델이 없으면 MiniMax로 폴백

---

## 폴더 구조

```
discord-bot/
├── index.js                    ← 진입점 (리팩토링)
├── src/
│   ├── commands/
│   │   ├── tts.js              ← /tts 시작, /tts 중지
│   │   ├── 위로해줘.js          ← /위로해줘
│   │   ├── 오늘하루.js          ← /오늘하루
│   │   └── 캐릭터.js           ← /캐릭터 전환
│   ├── services/
│   │   ├── ttsService.js       ← TTS API 추상화 (Fish/MiniMax)
│   │   └── chiikawa.js         ← 캐릭터 데이터, 이미지, 대사
│   └── utils/
│       └── voiceManager.js     ← 음성채널 입/퇴장, 재생 큐
├── .env                        ← API 키 (절대 커밋 금지!)
├── .gitignore
└── package.json
```

---

## 구현 단계

### 1단계: 환경 세팅

```bash
npm install @discordjs/voice @discordjs/opus ffmpeg-static axios dotenv
```

`.env` 파일 생성:
```
DISCORD_TOKEN=여기에_봇_토큰
FISH_AUDIO_API_KEY=여기에_Fish_Audio_키
MINIMAX_API_KEY=여기에_MiniMax_키
MINIMAX_GROUP_ID=여기에_그룹_ID
```

> Fish Audio 키 발급: https://fish.audio → 로그인 → API Keys
> MiniMax 키 발급: https://platform.minimaxi.com → API 관리

---

### 2단계: 캐릭터 데이터 정의 (`src/services/chiikawa.js`)

각 캐릭터의:
- Fish Audio 목소리 모델 ID
- MiniMax voice_id
- 위로 대사 풀 (한국어)
- 오늘하루 공감 대사 풀
- 이미지 URL 목록

#### 캐릭터별 목소리 방향성
| 캐릭터 | 특징 | TTS 설정 방향 |
|--------|------|--------------|
| 치이카와 | 소심하고 귀여운, 자주 울음 | 높은 피치, 부드러운 톤 |
| 하치와레 | 약간 더 활발, 따뜻함 | 중간 피치, 밝은 톤 |
| 모몽가 | 여유롭고 느긋함 | 낮은 피치, 느린 속도 |

#### Fish Audio에서 목소리 모델 찾기
1. https://fish.audio 접속
2. 검색창에 "chiikawa", "anime", "kawaii" 등 검색
3. 마음에 드는 모델의 ID 복사 (URL에서 확인)
4. `chiikawa.js`의 `FISH_MODEL_ID`에 입력

---

### 3단계: TTS 서비스 구현 (`src/services/ttsService.js`)

**Fish Audio API 호출 형식:**
```js
POST https://api.fish.audio/v1/tts
Headers: {
  Authorization: "Bearer {API_KEY}",
  Content-Type: "application/json"
}
Body: {
  text: "읽을 텍스트",
  reference_id: "목소리_모델_ID",  // Fish Audio 모델 ID
  format: "mp3",
  mp3_bitrate: 128
}
// 응답: audio/mpeg 바이너리 스트림
```

**MiniMax API 호출 형식:**
```js
POST https://api.minimaxi.chat/v1/t2a_v2?GroupId={GROUP_ID}
Headers: {
  Authorization: "Bearer {API_KEY}",
  Content-Type: "application/json"
}
Body: {
  model: "speech-02-hd",
  text: "읽을 텍스트",
  voice_setting: {
    voice_id: "female-tianmei",  // 목소리 ID
    speed: 1.0,
    pitch: 0
  },
  audio_setting: {
    audio_sample_rate: 32000,
    bitrate: 128000,
    format: "mp3"
  }
}
```

---

### 4단계: 음성채널 관리 (`src/utils/voiceManager.js`)

핵심 흐름:
```
1. 사용자 음성채널 확인
2. joinVoiceChannel() 로 봇 입장
3. TTS API 호출 → MP3 버퍼 반환
4. createAudioResource() 로 재생 리소스 생성
5. AudioPlayer로 재생
6. 재생 큐(Queue)로 순서 관리 (동시 요청 처리)
```

---

### 5단계: 명령어 구현

#### `/tts 시작`
1. 유저가 음성채널에 있는지 확인
2. 봇이 같은 채널 입장
3. 해당 서버의 TTS 세션 활성화 (Map으로 관리)
4. 이후 해당 텍스트채널 메시지 감지 → 자동 TTS

#### `/위로해줘`
```
응답 구조:
┌─────────────────────────────┐
│ [캐릭터 이미지 (랜덤)]       │
│ 치이카와가 말해줘요:          │
│ "오늘 정말 수고했어요 🌸"    │
│ [TTS 재생 중...]            │
└─────────────────────────────┘
```

#### `/오늘하루 [내용]`
```
사용 예시: /오늘하루 오늘 시험을 망쳤어
응답:
- 랜덤 캐릭터 이미지 임베드
- 캐릭터 말투로 공감하는 텍스트
- 음성채널에 있으면 TTS로도 재생
```

---

### 6단계: 메시지 감지 (TTS 자동 읽기)

```js
client.on('messageCreate', async (message) => {
  // 봇 메시지 무시
  if (message.author.bot) return;

  // TTS 세션이 활성화된 서버인지 확인
  const session = ttsSessionMap.get(message.guildId);
  if (!session) return;

  // 지정된 채널인지 확인
  if (message.channelId !== session.textChannelId) return;

  // TTS 생성 후 음성채널 재생
  const audio = await ttsService.generate(message.content, session.character);
  await voiceManager.play(message.guildId, audio);
});
```

> GatewayIntentBits에 `MessageContent`, `GuildMessages`, `GuildVoiceStates` 추가 필요

---

## 위로/공감 대사 예시 (하드코딩 풀)

### 치이카와 위로 대사
- "...괜찮아요. 여기 있을게요. (작은 목소리로)"
- "오늘 정말 많이 힘들었죠? 치이카와도 알아요..."
- "같이 있어줄게요. 혼자가 아니에요."

### 하치와레 위로 대사
- "야, 괜찮아! 오늘 하루 진짜 고생했다!"
- "걱정 마! 하치와레가 옆에 있잖아~"
- "힘든 날도 있는 거야. 내일은 더 좋을 거야!"

### 모몽가 위로 대사
- "...뭐, 다 잘 될 거야. (느긋하게)"
- "그럴 수도 있지. 너무 힘들게 생각하지 마."
- "오늘은 그냥 쉬어. 내가 봐줄게."

---


## 캐릭터 이미지 세팅 방법

### 방법 A: 이미지 URL 목록 하드코딩
```js
// src/services/chiikawa.js
const IMAGES = {
  chiikawa: [
    'https://...이미지1.jpg',
    'https://...이미지2.jpg',
  ],
  hachiware: [...],
  momonga: [...]
};
```

### 방법 B: 로컬 이미지 폴더
```
assets/images/chiikawa/1.png
assets/images/chiikawa/2.png
assets/images/hachiware/1.png
```
Discord attachment로 업로드해서 임베드에 표시

---

## 주의사항

1. **토큰 보안**: `.env`를 `.gitignore`에 추가, 절대 코드에 직접 입력하지 말 것
2. **TTS 길이 제한**: 너무 긴 텍스트는 잘라서 처리 (보통 500자 이하)
3. **봇 권한**: `Connect`, `Speak` 권한 필요
4. **Intent 설정**: Discord Developer Portal에서 `Message Content Intent` 활성화 필수
5. **ffmpeg**: Windows에서 `ffmpeg-static` npm 패키지 사용 (별도 설치 불필요)

---

## 구현 순서 권장

```
1. .env 세팅 + dotenv 적용
2. ttsService.js 구현 + 테스트 (텍스트 → MP3 파일 저장 테스트)
3. voiceManager.js 구현 + 테스트 (MP3 파일 → 음성채널 재생)
4. chiikawa.js 캐릭터 데이터 정의
5. /위로해줘 명령어 업그레이드
6. /오늘하루 명령어 구현
7. /tts 시작·중지 + 채팅 자동 읽기 구현
8. /캐릭터 전환 명령어 구현
```

---

## 다음 작업

`CHIIKAWA_BOT_PLAN.md`를 기반으로 "어느 단계부터 구현할까요?" 라고 물어보면
단계별로 실제 코드를 작성해드립니다.
