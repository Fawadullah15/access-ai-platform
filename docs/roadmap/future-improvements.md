# Future Improvements & Long-Term Platform Roadmap

## 1. Overview

While the 9-Phase Engineering Roadmap delivers a production-grade Buildathon MVP, AccessAI is conceived as a persistent, high-impact public benefit infrastructure. This document outlines strategic features and architectural enhancements prioritized for post-MVP releases.

---

## 2. Strategic Enhancement Areas

```
+---------------------------------------------------------------------------------+
|                        AccessAI Long-Term Evolution                             |
+--------------------------+--------------------------+---------------------------+
| Multi-Model Intelligence | Automated Data Ingestion | Omnichannel Accessibility |
| - Qwen Provider Active   | - Government Crawlers    | - WhatsApp & SMS Bots     |
| - Local Ollama Edge AI   | - Gazette PDF Parsers    | - IVR Voice Phone Calls   |
| - Cost/Latency Routing   | - Human-in-the-Loop Queue| - Low-Bandwidth PWA Mode  |
+--------------------------+--------------------------+---------------------------+
```

---

## 3. Detailed Future Initiatives

### 3.1 Multi-Model AI Routing & Qwen Provider Activation
- **Qwen Activation:** Once a Qwen API key (DashScope or OpenAI-compatible endpoint) is provisioned, activate `QwenProvider` via `AI_PROVIDER=qwen`.
- **Intelligent Model Routing:**
  - Route simple search queries to lightweight models (`gemini-2.5-flash` or `qwen-turbo`) for speed and minimal token cost.
  - Route complex, multi-constraint Pashto dialect conversations to specialized or larger models.
- **Edge Inference with Ollama:** Deploy small open-source models (e.g., Llama 3 8B, Qwen 2.5 7B) locally for zero-cost offline demonstrations.

### 3.2 Automated Ingestion & Gazette PDF Parser
- **Official Portal Crawlers:** Automated scrapers monitoring official government domains (`hec.gov.pk`, `kpitb.gov.pk`, `peef.punjab.gov.pk`, `navttc.gov.pk`).
- **Gazette PDF Extraction:** Extract tables, eligibility criteria, and deadlines from published government circulars using OCR and structured document intelligence.
- **Human-in-the-Loop Moderation Queue:** Crawled opportunities are ingested as `pending_verification` for administrative review before going live.

### 3.3 Ultra-Low Latency Streaming Voice via WebSockets
- Replace standard REST audio uploads with bidirectional WebSocket streaming.
- Stream microphone audio chunks directly to a streaming ASR service, achieving instant sub-500ms voice transcription.
- Stream TTS audio chunks back to the browser in real time.

### 3.4 Regional Fine-Tuned Pashto Speech Recognition
- Train or fine-tune Whisper checkpoints on regional Pashto dialect corpora (Yusufzai, Kandahari, Southern) to maximize word error rate (WER) improvements on accented speech.

### 3.5 Omnichannel Access: WhatsApp & SMS Integration
- Provide a WhatsApp Business bot interface allowing users in rural areas with poor internet to search opportunities by sending a voice note on WhatsApp.
- Automated SMS alerts for upcoming scholarship deadlines.

### 3.6 Automated Application Dossier Builder
- Generate pre-filled PDF application forms and personalized cover letters/SOPs tailored to the specific opportunity guidelines.
