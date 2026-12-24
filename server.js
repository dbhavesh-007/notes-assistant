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

app.listen(3000, () => console.log('http://localhost:3000'));