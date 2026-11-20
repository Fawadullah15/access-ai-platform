# Module Specification: Voice Assistant & Speech Pipeline

## 1. Purpose & Responsibilities
The **Voice Assistant & Speech Pipeline** module enables hands-free, voice-first opportunity discovery and guidance. It accommodates users with low literacy, visual impairments, or regional language preferences across Pakistan by providing speech-to-text (ASR) transcription and neural text-to-speech (TTS) synthesis in **Pashto**, **Urdu**, and **English**.

---

## 2. How the Module Works

```mermaid
flowchart LR
    Mic["1. User speaks in Pashto / Urdu"] --> ClientBlob["2. Web Audio MediaRecorder (WebM/WAV)"]
    ClientBlob --> TranscribeAPI["3. POST /assistant/voice/transcribe"]
    TranscribeAPI --> AudioSvc["4. Transcode to 16kHz Mono WAV"]
    AudioSvc --> WhisperASR["5. Whisper ASR Engine"]
    WhisperASR --> Normalizer["6. Pashto/Urdu Unicode Normalizer"]
    Normalizer --> Assistant["7. Process Query via Gemini Assistant"]
    Assistant --> SynthesisAPI["8. POST /assistant/voice/synthesize"]
    SynthesisAPI --> EdgeTTS["9. Edge-TTS Neural Voice"]
    EdgeTTS --> AudioStream["10. Stream MP3 Audio to Client"]
    AudioStream --> Speaker["11. Auto-Play Audio Response"]
```

---

## 3. Inputs & Outputs

### 3.1 Transcribe Input & Output
- **Input:** Multipart form data containing:
  - `file`: Audio binary (WebM, WAV, OGG; $\le 5$MB, $\le 30$s).
  - `language_hint`: `ps` | `ur` | `en`.
- **Output (`TranscriptionResponse`):**
  - `text`: Clean, normalized transcript string.
  - `detected_language`: `ps` | `ur` | `en`.
  - `confidence`: Confidence score (float).

### 3.2 Synthesize Input & Output
- **Input (`SynthesisRequest`):**
  - `text`: Text string to be spoken.
  - `language`: `ps` | `ur` | `en`.
  - `voice_gender`: `female` | `male` (default: `female`).
- **Output:** Audio binary stream (`Content-Type: audio/mpeg`).

---

## 4. Internal Logic & Business Rules
1. **Audio Sanitization:** Uploaded audio is validated for duration ($\le 30$ seconds) and transcoded in memory to 16,000 Hz, 16-bit mono PCM.
2. **Unicode Normalization:** Corrects discordant keyboard codepoints for Pashto characters (`ښ`, `ږ`, `څ`, `ځ`, `ۍ`, `ې`, `ئ`) before handing text to the conversational assistant.
3. **Neural Voice Selection:**
   - Urdu: `ur-PK-UzmaNeural` (female) or `ur-PK-AsadNeural` (male).
   - English: `en-US-JennyNeural`.
   - Pashto: Tested neural regional model with browser speech synthesis fallback.

---

## 5. Database Tables & Relationships
- Operates in-memory for audio streaming; resulting transcribed queries and synthesized answers are stored in `messages` under `conversations`.

---

## 6. API Endpoints
- `POST /api/v1/assistant/voice/transcribe` — Transcribes uploaded speech audio to text.
- `POST /api/v1/assistant/voice/synthesize` — Synthesizes text to streaming MP3 audio.

---

## 7. Error Handling & Rate Limiting
- Upload $> 5$MB ➔ `413 Payload Too Large`.
- Unparseable or silent audio ➔ `400 Bad Request` ("Audio could not be transcribed").
- Rate limit: 10 voice requests per minute per IP.

---

## 8. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_voice.py`:
  - Pashto letter normalizer converts all 5 "Ye" variants to standard codepoints.
  - Whisper engine transcribes audio fixtures cleanly.
  - EdgeTTS synthesizes valid MP3 audio bytes.
- **Acceptance Criteria:** Audio recording transcribes in $< 2.0$ seconds; audio synthesis begins streaming in $< 1.5$ seconds.
