import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '2mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface GenerateRequestBody {
  spec?: {
    id: string;
    title: string;
    version: string;
    purpose: string;
    questionAnswered: string;
    guidingPrinciple: string;
    redFlags: string[];
    defaultPayload: Record<string, unknown>;
  };
  stage?: {
    code: string;
    name: string;
  };
  clientContext?: {
    client: string;
    industry: string;
    horizon: string;
    sponsor: string;
    challenge: string;
    environment: string;
  };
}

app.post('/api/generate-deliverable', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY no está configurada. Agrégala en Settings > Secrets para habilitar la generación con IA.',
      });
      return;
    }

    const { spec, stage, clientContext } = (req.body || {}) as GenerateRequestBody;

    if (!spec || !spec.defaultPayload || !clientContext?.client) {
      res.status(400).json({
        error: 'Faltan datos requeridos (entregable o contexto del cliente).',
      });
      return;
    }

    const systemInstruction = `Eres un Consultor Principal de Outside Co. (Non-linear thinkers · Framework V2.2).
Tu tarea es generar contenido estratégico de nivel ejecutivo en español, riguroso, accionable y adaptado al cliente especificado.
Debes responder EXCLUSIVAMENTE con un objeto JSON válido que respete exactamente la estructura de claves, tipos de datos y anidación del esquema de referencia provisto.
Reglas clave:
- No inventes claves nuevas en el nivel raíz ni elimines secciones obligatorias del esquema.
- Mantén "deliverableType" exactamente igual al del esquema base.
- Para campos numéricos (como "x", "y", "readinessScore", "startPeriod", "endPeriod", "totalPeriods", "totalPrinciplesCount", "promotedToPatternLibraryCount") devuelve números válidos.
- Para booleanos (como "isClient", "isRecommended", "stage5Candidate") devuelve booleanos válidos.
- Evita caer en cualquiera de los Red Flags metodológicos indicados.`;

    const prompt = `Genera el entregable "${spec.title} (${spec.version})" correspondiente a "${stage?.code || ''}: ${stage?.name || ''}".

REGLAS METODOLÓGICAS OBLIGATORIAS:
- Propósito: ${spec.purpose}
- Pregunta que responde: ${spec.questionAnswered}
- Principio rector: ${spec.guidingPrinciple}
- Red Flags a evitar: ${(spec.redFlags || []).join(' | ')}

CONTEXTO DEL CLIENTE Y ENTORNO (CRM):
- Cliente: ${clientContext.client}
- Industria / Entorno: ${clientContext.industry || 'No especificada'}
- Horizonte / Alcance: ${clientContext.horizon || 'No especificado'}
- Mandante / Patrocinador: ${clientContext.sponsor || 'No especificado'}
- Solicitud / Desafío: ${clientContext.challenge || 'No especificada'}
- Activos, Competidores y Restricciones: ${clientContext.environment || 'No especificados'}

ESQUEMA JSON DE REFERENCIA (respeta exactamente estas claves y tipos):
${JSON.stringify(spec.defaultPayload, null, 2)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const rawText = (response.text || '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'El modelo devolvió una respuesta vacía.' });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      parsed = JSON.parse(cleaned);
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      res.status(502).json({ error: 'La respuesta generada no es un objeto JSON válido.' });
      return;
    }

    res.json({ payload: parsed });
  } catch (err) {
    console.error('Error generating deliverable with Gemini:', err);
    const message =
      err instanceof Error ? err.message : 'Error inesperado al conectar con Gemini.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Outside Co. server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
