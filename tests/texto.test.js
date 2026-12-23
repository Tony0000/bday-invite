import test from 'node:test';
import assert from 'node:assert/strict';
import { ajustarNome, normalizarNome } from '../js/texto.js';

const medir = (texto) => texto.length * 50;
const opcoes = { largura: 900, maximo: 140, maximoDuasLinhas: 104, minimoUmaLinha: 92 };
const ajustar = (nome) => ajustarNome(nome, medir, opcoes);

test('normaliza espaços e acentos decompostos', () => {
  assert.equal(normalizarNome('  José   da\tSilva '), 'José da Silva');
  assert.equal(normalizarNome('Joa\u0303o'), 'João');
  assert.equal(normalizarNome('   '), '');
});

test('nome curto usa uma linha no tamanho máximo', () => {
  assert.deepEqual(ajustar('Ana,'), { linhas: ['Ana,'], tamanho: 140 });
});

test('nome composto longo quebra em duas linhas equilibradas', () => {
  const { linhas, tamanho } = ajustar('Maria Eduarda e João Guilherme,');
  assert.deepEqual(linhas, ['Maria Eduarda', 'e João Guilherme,']);
  assert.equal(tamanho, 104);
});

test('qualquer nome de 60 caracteres cabe na largura', () => {
  for (const nome of ['W'.repeat(60), 'Maria '.repeat(10).trim(), 'A '.repeat(30).trim()]) {
    const { linhas, tamanho } = ajustar(nome);
    assert.ok(linhas.length <= 2);
    for (const linha of linhas) assert.ok((medir(linha) * tamanho) / 100 <= opcoes.largura);
  }
});
