import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createChronosVoiceService,
  validateSpeakRequestBody,
} from './server/chronosVoiceArchitecture.ts';
import type { ChronosConversationRequest } from './src/types/chronosVoice.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  const voiceService = createChronosVoiceService({
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    ELEVENLABS_API_KEY: process.env.ELEVENLABS_API_KEY,
    ELEVENLABS_VOICE_ID_EN: process.env.ELEVENLABS_VOICE_ID_EN,
    ELEVENLABS_VOICE_ID_FR: process.env.ELEVENLABS_VOICE_ID_FR,
  });

  app.get('/api/chronos/voice-status', (_req, res) => {
    res.json(voiceService.getVoiceStatus());
  });

  app.get('/api/chronos/status', (_req, res) => {
    res.json(voiceService.getStatus());
  });

  app.post('/api/chronos/speak', async (req, res) => {
    const validated = validateSpeakRequestBody(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: 'INVALID_PAYLOAD', message: validated.error });
      return;
    }

    const result = await voiceService.synthesizeSpeech(validated.data);
    if (!result.ok) {
      res.status(result.status).json({
        error: result.code,
        message: result.message,
      });
      return;
    }

    res.setHeader('Content-Type', result.audio.mimeType);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.setHeader('X-Chronos-Voice-Provider', result.audio.provider);
    res.send(result.audio.buffer);
  });

  app.post('/api/chronos/converse', async (req, res) => {
    const payload = (req.body ?? {}) as ChronosConversationRequest;
    const result = await voiceService.handleConverse(payload);
    res.status(result.status).json(result.body);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Tense Quest server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Tense Quest server:', err);
  process.exit(1);
});
