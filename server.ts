import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post('/api/ai/architect', async (req, res) => {
  const { goal } = req.body;
  if (!goal) return res.status(400).json({ error: 'Goal is required' });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Design a strategic project roadmap for the following goal: "${goal}". 
      Respond with a detailed strategy and a list of at least 5 actionable tasks.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Short catchy title for the project" },
            strategy: { type: Type.STRING, description: "A high-level strategic summary (2-3 paragraphs)" },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priority: { type: Type.STRING, enum: ["low", "medium", "high"] }
                },
                required: ["title", "description", "priority"]
              }
            }
          },
          required: ["title", "strategy", "tasks"]
        }
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error('Gemini Architect Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/decompose', async (req, res) => {
  const { taskTitle, taskDescription } = req.body;
  if (!taskTitle) return res.status(400).json({ error: 'Task title is required' });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Decompose the following task into 5-8 atomic, actionable micro-steps:
      Task: ${taskTitle}
      Description: ${taskDescription || 'No description provided'}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["steps"]
        }
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error('Gemini Decompose Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Vite Middleware
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

bootstrap();
