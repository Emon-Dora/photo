const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, 'db.json');
const DIR = path.join(__dirname, 'u');
if (!fs.existsSync(DIR)) fs.mkdirSync(DIR);
if (!fs.existsSync(DB)) fs.writeFileSync(DB, '[]');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10<<20 } });

app.use(express.static(__dirname));
app.use(express.json());

function read() { return JSON.parse(fs.readFileSync(DB)) }
function write(d) { fs.writeFileSync(DB, JSON.stringify(d)) }

app.get('/api/photos', (r, s) => { s.json(read().reverse()) });

app.post('/api/upload', upload.single('f'), (r, s) => {
  if (!r.file) return s.status(400).json({ e: 'no file' });
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  const ext = path.extname(r.file.originalname) || '.jpg';
  fs.writeFileSync(path.join(DIR, id+ext), r.file.buffer);
  const d = read(); d.push({ id, stored: id+ext, size: r.file.size, createdAt: Date.now() }); write(d);
  s.json({ ok: 1 });
});

app.get('/u/:f', (r, s) => s.sendFile(path.join(DIR, r.params.f)));

app.get('/api/photo/:id', (r, s) => { const p = read().find(x => x.id === r.params.id); if (!p) return s.status(404).json({e:'nf'}); s.json(p) });

app.get('/api/dl/:id', (r, s) => {
  const p = read().find(x => x.id === r.params.id);
  if (!p) return s.status(404).end();
  s.download(path.join(DIR, p.stored));
});

app.delete('/api/photo/:id', (r, s) => {
  let d = read(); const i = d.findIndex(x => x.id === r.params.id);
  if (i===-1) return s.status(404).json({ e: 'not found' });
  const f = path.join(DIR, d[i].stored); if (fs.existsSync(f)) fs.unlinkSync(f);
  d.splice(i,1); write(d); s.json({ ok: 1 });
});

app.listen(PORT, '0.0.0.0', () => console.log(PORT));
