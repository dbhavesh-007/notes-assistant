const express = require('express');
const app = express();

app.use(express.static('public'));
app.use(express.json({ limit: '1mb' }));

let chunks = [];

function splitIntoChunks(title, text) {
  const paragraphs = text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const result = [];
  let current = '';
  for (const p of paragraphs) {
    current += (current ? '\n\n' : '') + p;
    if (current.length >= 400) {
      result.push({ title, text: current });
      current = '';
    }
  }
  if (current) result.push({ title, text: current });
  return result;
}

app.get('/health', (req, res) => res.send('Notes assistant is running'));

app.post('/notes', (req, res) => {
  const { title, text } = req.body;
  if (!title || !text) return res.status(400).json({ error: 'Title and text are required' });
  const newChunks = splitIntoChunks(title.trim(), text);
  chunks.push(...newChunks);
  res.json({ added: newChunks.length, total: chunks.length });
});

app.get('/notes', (req, res) => {
  res.json({ total: chunks.length, chunks });
});
const STOP_WORDS = new Set(['the', 'is', 'are', 'was', 'what', 'how', 'why', 'when', 'which',
  'who', 'does', 'did', 'and', 'for', 'with', 'from', 'that', 'this', 'about', 'explain',
  'tell', 'give', 'can', 'you', 'between', 'difference']);

function words(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || [])
    .filter(w => w.length > 2 && !STOP_WORDS.has(w));
}

function search(question, limit = 3) {
  const queryWords = [...new Set(words(question))];
  return chunks
    .map(chunk => {
      const chunkWords = words(chunk.text);
      let score = 0;
      for (const q of queryWords) {
        const hits = chunkWords.filter(w => w === q).length;
        if (hits) score += 1 + Math.min(hits, 5) * 0.2;
      }
      return { ...chunk, score };
    })
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .filter((c, i, arr) => c.score >= arr[0].score * 0.4)
    .slice(0, limit);
}

app.post('/ask', (req, res) => {
  const { question } = req.body;
  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'Please type a question' });
  }
  res.json({ matches: search(question) });
});
app.listen(3000, () => console.log('http://localhost:3000'));