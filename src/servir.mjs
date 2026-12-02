// Servidor simples para ver o site no computador: http://localhost:4173
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../site/', import.meta.url));
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png' };

createServer(async (req, res) => {
  try {
    const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const arquivo = normalize(join(raiz, caminho.endsWith('/') ? caminho + 'index.html' : caminho));
    if (!arquivo.startsWith(raiz.endsWith(sep) ? raiz : raiz + sep)) throw new Error('fora da pasta');
    const corpo = await readFile(arquivo);
    res.writeHead(200, { 'content-type': tipos[extname(arquivo)] ?? 'application/octet-stream' }).end(corpo);
  } catch {
    res.writeHead(404).end('Não encontrado. Rode "npm run demo" ou "npm run build" antes.');
  }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
