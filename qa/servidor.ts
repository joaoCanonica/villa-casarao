import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';

/** Serve dist como ele é, só para o teste. */
const RAIZ = resolve('dist');
const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.avif': 'image/avif', '.webp': 'image/webp', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4',
};

createServer(async (pedido, resposta) => {
  const caminho = decodeURIComponent(new URL(pedido.url!, 'http://localhost').pathname);
  const arquivo = join(RAIZ, caminho.endsWith('/') ? `${caminho}index.html` : caminho);
  try {
    if (!arquivo.startsWith(RAIZ)) throw new Error('fora de dist');
    const corpo = await readFile(arquivo);
    const tipo = TIPOS[extname(arquivo)] ?? 'application/octet-stream';
    const [, de, ate] = /^bytes=(\d+)-(\d*)$/.exec(pedido.headers.range ?? '') ?? [];
    if (de === undefined) return void resposta.writeHead(200, { 'content-type': tipo, 'accept-ranges': 'bytes' }).end(corpo);
    const fim = ate ? Math.min(Number(ate), corpo.length - 1) : corpo.length - 1;
    resposta.writeHead(206, { 'content-type': tipo, 'content-range': `bytes ${de}-${fim}/${corpo.length}` }).end(corpo.subarray(Number(de), fim + 1));
  } catch {
    resposta.writeHead(404).end();
  }
}).listen(Number(process.argv[2]));
