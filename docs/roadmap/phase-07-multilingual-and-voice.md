# Roadmap Phase 07: Multilingual & Voice Interface

## 1. Objective
Implement the regional voice processing pipeline supporting speech-to-text (Whisper ASR), text normalization for Pashto and Urdu scripts, and neural text-to-speech synthesis (EdgeTTS). Integrate voice recording and playback components into the React frontend.

---

## 2. Prerequisites
- Phase 04 completed (AI Assistant).
- Phase 06 completed (Frontend UI).
- `ffmpeg` installed on the host or container environment.

---

## 3. Repository Areas to Inspect
- `docs/11-MULTILINGUAL-AND-VOICE.md` — Linguistic specifications, normalizers, and audio specs.
- `backend/app/api/v1/assistant.py` — Route mount point for voice endpoints.
- `frontend/src/components/assistant/` — Voice UI integration points.

---

## 4. Exact Tasks

### Task 4.1: Audio Processing & Normalizer Service
- Update `backend/requirements.txt`:
  ```text
  openai-whisper>=20231117
  edge-tts>=6.1.12
  pydub>=0.25.1
  ```
- Implement `backend/app/services/voice/normalizer.py`:
  - Standardizes Pashto letter variants (`ښ`, `ږ`, `څ`, `ځ`, `ۍ`, `ې`, `ئ`).
  - Standardizes Urdu Arabic/Persian letter variants.
- Implement `backend/app/services/voice/audio.py`:
  - Validates audio size ($\le 5$MB) and duration ($\le 30$ seconds).
  - Transcodes WebM/OGG to 16kHz mono WAV using `pydub`/`ffmpeg`.

### Task 4.2: Speech-to-Text (ASR) Engine
- Implement `backend/app/services/voice/asr.py`:
  - `WhisperASRProvider` with language hints (`ps`, `ur`, `en`).
  - Mock ASR provider for fast local unit testing without GPU overhead.
- Implement API endpoint: `POST /api/v1/assistant/voice/transcribe`.

### Task 4.3: Text-to-Speech (TTS) Engine
- Implement `backend/app/services/voice/tts.py`:
  - `EdgeTTSProvider` synthesizing audio using `ur-PK-UzmaNeural` and regional voices.
  - Returns audio stream as `audio/mpeg`.
- Implement API endpoint: `POST /api/v1/assistant/voice/synthesize`.

### Task 4.4: Frontend Audio Components
- Build `VoiceRecorder.tsx` in `frontend/src/components/common/`:
  - Uses browser `MediaRecorder` API.
  - Pulsing waveform animation during recording.
  - Emits audio blob to transcription endpoint.
- Build `AudioPlayer.tsx`:
  - Plays returned speech streams with play/pause and progress indicators.
- Wire microphone button inside `ChatDrawer.tsx`:
  - Tapping mic records audio ➔ transcribes ➔ submits query to AI assistant ➔ plays spoken response.

---

## 5. Expected Files and Changes

```
backend/app/
├── services/voice/
│   ├── __init__.py
│   ├── audio.py
│   ├── normalizer.py
│   ├── asr.py
│   └── tts.py
├── api/v1/
│   └── voice.py
└── tests/
    └── test_voice.py
frontend/src/
├── components/
│   ├── common/
│   │   ├── VoiceRecorder.tsx
│   │   └── AudioPlayer.tsx
│   └── assistant/
│       └── ChatDrawer.tsx (updated)
└── services/
    └── voice.ts
```

---

## 6. Database Changes
- No schema changes required (audio files are processed transiently in memory).

---

## 7. API Changes
- `POST /api/v1/assistant/voice/transcribe` (Multipart audio file upload, returns transcript).
- `POST /api/v1/assistant/voice/synthesize` (JSON text payload, returns MP3 audio stream).

---

## 8. Frontend Changes
- Adds floating voice recording button and inline audio player in chat messages.

---

## 9. Security Requirements
- Max upload size of 5MB strictly enforced.
- Files transcoded in memory; temporary files wiped immediately post-processing.
- Rate limiting on `/assistant/voice/*`: max 10 requests per minute per IP.

---

## 10. Unit and Integration Tests
- `backend/app/tests/test_voice.py`:
  - `test_pashto_text_normalization`
  - `test_urdu_text_normalization`
  - `test_audio_transcode_rejects_oversized_file`
  - `test_transcribe_and_synthesize_endpoints`

---

## 11. Manual Verification Steps
1. In the frontend chat drawer, tap the microphone icon.
2. Speak in Urdu: *"مجھے وظائف دکھائیں"*.
3. Verify that the transcript appears in the input field.
4. Verify that the assistant answers with both text and an auto-playing voice response.

---

## 12. Acceptance Criteria
- [ ] Browser records audio cleanly without permission errors.
- [ ] Backend transcribes audio into normalized text.
- [ ] EdgeTTS synthesizes natural audio with low latency ($< 1.5$ seconds).
- [ ] Voice loop works end-to-end on both desktop and mobile viewports.

---

## 13. Definition of Done
- Voice service fully operational and covered by unit tests.
- Frontend voice controls integrated with error fallbacks.

---

## 14. Dependencies for the Next Phase
- Phase 08 (Testing & Security Hardening) verifies voice rate limiting and end-to-end quality.
