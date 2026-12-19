import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import type { EvidenceDocument } from './src/types.ts';
import { retrieveChunks, runKeywordFallback } from './server/retrieval.ts';
import { generateGroundedAnswer, isGeminiConfigured } from './server/gemini.ts';
import { extractEvidenceFromUpload } from './server/extract.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '6mb' }));

// Security response headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
  },
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: isGeminiConfigured(),
    model: 'Gemini Helium',
  });
});

app.post('/api/query', async (req, res) => {
  try {
    const {
      question,
      caseId = 'FQ-2026-001',
      documents,
      mode = 'auto',
      maxPassages = 7,
    } = req.body ?? {};

    if (typeof question !== 'string' || question.trim().length < 3) {
      res.status(400).json({ error: 'Please enter a specific investigation question (at least 3 characters).' });
      return;
    }

    if (question.length > 1000) {
      res.status(400).json({ error: 'Question is too long (maximum 1,000 characters).' });
      return;
    }

    if (!Array.isArray(documents) || documents.length === 0) {
      res.status(400).json({ error: 'No evidence documents were provided for retrieval.' });
      return;
    }

    const safeDocs = documents.filter(
      (d): d is EvidenceDocument =>
        Boolean(d && typeof d.id === 'string' && typeof d.name === 'string' && Array.isArray(d.sections))
    );

    const safeMax = Math.min(12, Math.max(3, Number(maxPassages) || 7));
    const trimmedQuestion = question.trim();
    const { chunks, coreMatchCount, coreTerms } = retrieveChunks(trimmedQuestion, safeDocs, safeMax);

    // Explicit offline / keyword mode selected by analyst
    if (mode === 'keyword') {
      const result = runKeywordFallback(
        String(caseId),
        trimmedQuestion,
        safeDocs,
        chunks,
        coreTerms,
        coreMatchCount,
        'Keyword retrieval mode is active in Settings. Results are strictly grounded in retrieved document excerpts.'
      );
      res.json(result);
      return;
    }

    // Attempt server-side Gemini RAG if configured
    if (isGeminiConfigured()) {
      try {
        const answer = await generateGroundedAnswer(String(caseId), trimmedQuestion, safeDocs, chunks);
        res.json(answer);
        return;
      } catch (aiErr) {
        const errMessage =
          aiErr instanceof Error ? aiErr.message : 'External AI service unavailable.';
        console.warn('[FORENSICQUERY] Gemini API fallback engaged:', errMessage);
        const fallback = runKeywordFallback(
          String(caseId),
          trimmedQuestion,
          safeDocs,
          chunks,
          coreTerms,
          coreMatchCount,
          'External AI service was temporarily unavailable. Answer generated using deterministic keyword retrieval over the exact indexed passages.'
        );
        res.json(fallback);
        return;
      }
    }

    // No API key configured: gracefully run functional keyword-search fallback
    const fallback = runKeywordFallback(
      String(caseId),
      trimmedQuestion,
      safeDocs,
      chunks,
      coreTerms,
      coreMatchCount,
      'Running local keyword retrieval fallback (no external AI key detected on server).'
    );
    res.json(fallback);
  } catch (err) {
    console.error('[FORENSICQUERY] /api/query error:', err);
    res.status(500).json({ error: 'Unable to process the evidence query right now. Please try again.' });
  }
});

app.post('/api/upload', (req, res) => {
  upload.single('file')(req, res, async (uploadErr: unknown) => {
    if (uploadErr) {
      if (uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({ error: 'File exceeds the 10 MB upload limit.' });
        return;
      }
      res.status(400).json({ error: 'Unable to read the uploaded file payload.' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'No file attached. Choose a PDF, TXT, or CSV evidence file.' });
      return;
    }

    const caseId = typeof req.body?.caseId === 'string' && req.body.caseId.trim()
      ? req.body.caseId.trim()
      : 'FQ-2026-001';

    try {
      const extracted = await extractEvidenceFromUpload(
        req.file.buffer,
        req.file.originalname,
        caseId
      );
      res.status(201).json({ document: extracted });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to extract readable text from file.';
      res.status(400).json({ error: message });
    }
  });
});

// Unknown API route safeguard
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    app.get('*', (_req, res) => {
      res.status(503).send('Application build output not found. Run npm run build first.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FORENSICQUERY server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FORENSICQUERY server:', err);
  process.exit(1);
});
