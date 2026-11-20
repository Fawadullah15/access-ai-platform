# 11 — Multilingual & Voice Processing Architecture

## 1. Regional Linguistic Context

AccessAI is purpose-built to break the linguistic barrier in Pakistan by providing native, first-class interaction in **Pashto (پښتو)**, **Urdu (اردو)**, and **English**.

### 1.1 Pashto Linguistic Realities & Technical Challenges
1. **Dialectal Diversity:**
   - **Northern / Yusufzai Dialect (Peshawar, Mardan, Swat):** Uses `ښ` as "kh" and `ږ` as "g".
   - **Southern / Kandahari Dialect (Quetta, Kandahar, Chaman):** Uses `ښ` as "sh" and `ږ` as "zh".
   - **Central / Wazirwola Dialect:** Distinct vowel shifts.
2. **Orthographic Variance:**
   - Pashto contains letters not present in Arabic or Urdu keyboards: `ښ`, `ږ`, `څ`, `ځ`, `ۍ`, `ې`, `ئ`, `ټ`, `ډ`, `ړ`, `ڼ`.
   - Different mobile keyboards emit conflicting Unicode codepoints for the 5 Pashto "Ye" variants (`ی`, `ې`, `ۍ`, `ي`, `ئ`).
   - **Mitigation:** A dedicated Unicode normalizer standardizes all variants prior to vectorization or LLM ingestion.

### 1.2 Urdu Typography & Nastaliq Cascades
- Urdu readers strongly prefer the **Nastaliq** calligraphic style over horizontal Naskh.
- Nastaliq renders words with diagonal, cascading baseline shifts, requiring greater line heights (`line-height: 2.2`) and padding to prevent visual clipping in React buttons and input boxes.

### 1.3 Romanized Transliteration (Roman Urdu / Roman Pashto)
- A significant demographic in Pakistan uses English keyboards to type phonetically (e.g., *"Mujhe IT field me scholarship chahiye"* or *"Mata da computer science da para scholarship pakar de"*).
- The Gemini system prompt explicitly recognizes Romanized inputs, identifies underlying intent, and responds in the user's preferred native script or clean English.

---

## 2. Voice Processing Architecture

```mermaid
flowchart LR
    subgraph Client ["Client Device"]
        Mic["Microphone (Web Audio MediaRecorder)"]
        AudioBlob["Audio Blob (WebM/WAV, 16kHz)"]
        Speaker["Audio Output Player"]
    end

    subgraph Backend ["FastAPI Voice Gateway"]
        Sanitizer["Audio Validation & Resampling (16kHz Mono)"]
        ASRModule["Whisper ASR Engine"]
        Normalizer["Pashto & Urdu Unicode Normalizer"]
        Assistant["Gemini Assistant Orchestrator"]
        TTSModule["Edge-TTS Neural Synthesizer"]
    end

    Mic --> AudioBlob
    AudioBlob -->|POST /assistant/voice/transcribe| Sanitizer
    Sanitizer --> ASRModule
    ASRModule --> Normalizer
    Normalizer -->|Cleaned Text| Assistant
    Assistant -->|Grounded Answer| TTSModule
    TTSModule -->|Audio Stream| Speaker
```

---

## 3. Speech-to-Text (ASR) Pipeline

### Specifications:
- **Audio Standards:** 16,000 Hz (16 kHz), 16-bit PCM Mono.
- **Allowed Containers:** WebM (`audio/webm`), WAV (`audio/wav`), OGG (`audio/ogg`).
- **Maximum File Size & Duration:** 5 MB; 30 seconds per query.
- **Engine Abstraction:**
  ```python
  # backend/app/services/voice/asr.py
  from abc import ABC, abstractmethod

  class BaseASRProvider(ABC):
      @abstractmethod
      async def transcribe(self, audio_bytes: bytes, language_hint: str) -> str:
          pass
  ```
- **Implementation:** OpenAI Whisper (`large-v3` or `faster-whisper` for lightweight local inference). The engine receives explicit language prompts (`ps`, `ur`, `en`) to stabilize regional recognition accuracy.

---

## 4. Text-to-Speech (TTS) Pipeline

### Specifications:
- **Streaming Output:** Audio streams directly to the frontend as `audio/mpeg` (MP3).
- **Engine:** Microsoft Edge-TTS (`edge-tts` Python library).
- **Configured Neural Voices:**
  - **Urdu:** `ur-PK-UzmaNeural` (female) and `ur-PK-AsadNeural` (male).
  - **English:** `en-US-JennyNeural` or `en-GB-SoniaNeural`.
  - **Pashto:** High-quality regional neural fallback voice or browser-native `SpeechSynthesisUtterance`.

---

## 5. Bidirectional UI & Typography Standards

### Font Integration:
```css
@import url('https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&family=Noto+Sans+Arabic:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap');

.font-urdu {
  font-family: 'Noto Nastaliq Urdu', serif;
  line-height: 2.2;
}

.font-pashto {
  font-family: 'Noto Sans Arabic', sans-serif;
  line-height: 1.8;
}

.font-sans {
  font-family: 'Inter', sans-serif;
  line-height: 1.5;
}
```

### React Direction Context:
When a user selects Pashto or Urdu, the React root node updates `dir="rtl"` and switches typography globally. Tailwind logical spacing (`ms-`, `me-`, `ps-`, `pe-`) ensures icons and margins mirror naturally.
