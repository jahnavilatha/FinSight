import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const OPENAI_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_KEY) {
  console.error('Missing OPENAI_API_KEY in .env');
  process.exit(1);
}

app.post('/api/agent', async (req, res) => {
  try {
    const { metrics, task } = req.body;
    const prompt = `You are a concise financial analytics assistant. Input: array of KPI objects with name, monthlyTotals, q1Total..q4Total, yearTotal, growth, outliers.
Task: ${task || 'Return JSON with top_gainers (top 3 by growth), top_decliners (top 3 by negative growth), anomalies (outliers per metric), summary (2-3 bullets), and 3 recommended actions.'}
Return only valid JSON. Data:\n\n${JSON.stringify(metrics)}`;

    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a concise financial insights assistant.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 800,
        temperature: 0.2,
      }),
    });

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content ?? '';

    try {
      const json = JSON.parse(content);
      return res.json({ ok: true, insights: json });
    } catch {
      return res.json({ ok: true, raw: content });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

const port = process.env.AI_PORT || 4000;
app.listen(port, () => console.log(`AI agent running on http://localhost:${port}`));