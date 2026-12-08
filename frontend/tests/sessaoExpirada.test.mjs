// Sessao vencida encerra o login; 401 de permissao e falta de rede nao.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const armazem = new Map();
globalThis.localStorage = {
  getItem: (k) => armazem.get(k) ?? null,
  setItem: (k, v) => armazem.set(k, v),
  removeItem: (k) => armazem.delete(k),
};
let responder;
const eventos = [];
globalThis.window = {
  location: { origin: 'http://app.test' },
  fetch: async (input) => responder(String(input)),
  dispatchEvent: (e) => eventos.push(e.type),
};

const { instalarAutenticacaoApi, conferirSessao, lerSessao } = await import('../src/utils/sessao.js');
instalarAutenticacaoApi();
const logar = () => armazem.set('omegatrack_sessao', JSON.stringify({ token: 'T', usuario: { matricula: '1' } }));
const assentar = () => new Promise((r) => setTimeout(r, 10));

test('401 com a sessao ainda valida (rota restrita) nao desloga', async () => {
  logar();
  responder = (url) => ({ status: url === '/api/contratos' ? 200 : 401 });
  await window.fetch('/api/usuarios');
  await assentar();
  assert.ok(lerSessao());
  assert.deepEqual(eventos, []);
});

test('sem rede mantem a sessao', async () => {
  responder = () => { throw new TypeError('offline'); };
  await conferirSessao();
  assert.ok(lerSessao());
});

test('sessao vencida desloga e avisa o app uma vez', async () => {
  responder = () => ({ status: 401 });
  await Promise.all([window.fetch('/api/obras'), window.fetch('/api/mob-desmob')]);
  await assentar();
  assert.equal(lerSessao(), null);
  assert.deepEqual(eventos, ['omegatrack:sessao-expirada']);
});
