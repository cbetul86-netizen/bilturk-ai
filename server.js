import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import OpenAI from 'openai';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT || 3000);
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/', rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(express.static(__dirname));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, configured: Boolean(client), service: 'bilturk-ai' });
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!client) return res.status(503).json({ error: 'Sunucuda OPENAI_API_KEY tanımlı değil. .env dosyasını ayarlayın.' });
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ error: 'Geçerli bir mesaj geçmişi gönderin (en fazla 30 mesaj).' });
    }
    const input = messages.map((m) => {
      if (!['user', 'assistant'].includes(m.role) || typeof m.content !== 'string') throw new Error('Mesaj biçimi geçersiz.');
      return { role: m.role, content: m.content.slice(0, 12000) };
    });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-6.2-sol',
      instructions: 'Sen BİLTÜRK AI adlı Türkçe öncelikli, dürüst ve yardımcı bir yapay zekâ asistanısın. Bilmediğin şeyleri uydurma. Güncel web erişimin yoksa bunu açıkça belirt. Kullanıcıya Türkçe yanıt ver; kullanıcı başka dil isterse o dile geç.',
      input
    });
    res.json({ content: response.output_text || 'Yanıt üretilemedi.' });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'Yapay zekâ isteği başarısız oldu.' });
  }
});

app.post('/api/images', async (req, res) => {
  try {
    if (!client) return res.status(503).json({ error: 'Sunucuda OPENAI_API_KEY tanımlı değil. .env dosyasını ayarlayın.' });
    const prompt = req.body?.prompt;
    const style = req.body?.style || 'Gerçekçi';
    if (typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ error: 'Bir görsel açıklaması yazın.' });
    if (prompt.length > 4000) return res.status(400).json({ error: 'Görsel açıklaması en fazla 4000 karakter olabilir.' });
    const result = await client.images.generate({
      model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1',
      prompt: `${prompt.trim()}\nGörsel tarzı: ${style}.`,
      size: '1024x1024'
    });
    const item = result.data?.[0];
    if (!item?.b64_json) throw new Error('Görsel modeli bir görsel döndürmedi.');
    res.json({ image: `data:image/png;base64,${item.b64_json}` });
  } catch (error) {
    console.error('Image error:', error);
    res.status(500).json({ error: error.message || 'Görsel oluşturulamadı.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.listen(port, () => console.log(`BİLTÜRK AI sunucusu http://localhost:${port} adresinde çalışıyor.`));
