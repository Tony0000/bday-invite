import { carregarFontes, desenharConvite } from './convite.js';
import { NOME_ARQUIVO, NOME_EXEMPLO } from './festa.js';
import { normalizarNome } from './texto.js';

const campo = document.querySelector('#nome');
const canvas = document.querySelector('#convite');
const botao = document.querySelector('#compartilhar');
const aviso = document.querySelector('#aviso');

const TIPO = 'image/png';
const podeCompartilhar = (() => {
  try {
    return navigator.canShare?.({ files: [new File([''], NOME_ARQUIVO, { type: TIPO })] }) ?? false;
  } catch {
    return false;
  }
})();

// A imagem fica pronta antes do toque: o iPhone recusa o menu se houver espera depois dele.
let arquivo = null;
let versao = 0;
let espera;

function gerarArquivo() {
  const atual = versao;
  canvas.toBlob((blob) => {
    if (atual !== versao) return;
    if (!blob) {
      aviso.textContent = 'Não foi possível gerar a imagem. Recarregue a página e tente de novo.';
      return;
    }
    arquivo = new File([blob], NOME_ARQUIVO, { type: TIPO });
    botao.disabled = false;
  }, TIPO);
}

function atualizar() {
  const nome = normalizarNome(campo.value);
  versao++;
  arquivo = null;
  botao.disabled = true;
  aviso.textContent = '';
  desenharConvite(canvas, nome || NOME_EXEMPLO);
  canvas.setAttribute('aria-label', `Convite para ${nome || NOME_EXEMPLO}`);
  clearTimeout(espera);
  if (nome) espera = setTimeout(gerarArquivo, 120);
}

function baixar() {
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement('a');
  link.href = url;
  link.download = NOME_ARQUIVO;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  aviso.textContent = 'Imagem baixada. Agora anexe-a na conversa do WhatsApp.';
}

botao.addEventListener('click', async () => {
  if (!arquivo) return;
  if (!podeCompartilhar) return baixar();
  try {
    await navigator.share({ files: [arquivo] });
  } catch (erro) {
    // AbortError: a pessoa fechou o menu, nada a fazer.
    if (erro.name !== 'AbortError') baixar();
  }
});

campo.addEventListener('input', atualizar);
campo.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') campo.blur();
});

if (!podeCompartilhar) botao.textContent = 'Baixar imagem';
await carregarFontes().catch(() => {});
atualizar();
