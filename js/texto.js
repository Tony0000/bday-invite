export function normalizarNome(texto) {
  return texto.normalize('NFC').replace(/\s+/g, ' ').trim();
}

/**
 * Escolhe tamanho e quebra do nome para caber na largura.
 * `medir(texto)` devolve a largura do texto com fonte de 100px.
 */
export function ajustarNome(texto, medir, { largura, maximo, maximoDuasLinhas, minimoUmaLinha }) {
  const tamanhoPara = (linhas, teto) =>
    Math.min(teto, ...linhas.map((linha) => Math.floor((largura / medir(linha)) * 100)));

  const umaLinha = { linhas: [texto], tamanho: tamanhoPara([texto], maximo) };
  if (umaLinha.tamanho >= minimoUmaLinha) return umaLinha;

  const palavras = texto.split(' ');
  let melhor = umaLinha;
  for (let i = 1; i < palavras.length; i++) {
    const linhas = [palavras.slice(0, i).join(' '), palavras.slice(i).join(' ')];
    const tamanho = tamanhoPara(linhas, maximoDuasLinhas);
    if (tamanho > melhor.tamanho) melhor = { linhas, tamanho };
  }
  return melhor;
}
