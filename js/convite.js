import { festa } from './festa.js';
import { ajustarNome } from './texto.js';

export const LARGURA = 1080;
export const ALTURA = 1920;
const CENTRO = LARGURA / 2;
const TOPO_RODAPE = 1370;

const COR = {
  fundo: '#ffd23f',
  raio: '#ffdc66',
  roxo: '#3d1466',
  rosa: '#e0206c',
  turquesa: '#0fa3a3',
  laranja: '#ff7a2f',
  violeta: '#7b3fc4',
  branco: '#ffffff',
};
const FESTIVAS = [COR.rosa, COR.turquesa, COR.laranja, COR.violeta];

const titulo = (px) => `400 ${px}px "Lilita One", "Arial Black", sans-serif`;
const corpo = (px) => `800 ${px}px Nunito, "Trebuchet MS", sans-serif`;

export function carregarFontes() {
  return Promise.all([
    document.fonts.load(titulo(100), 'ã87'),
    document.fonts.load(corpo(50), 'çã'),
  ]);
}

function escrever(ctx, texto, x, y, fonte, cor, alinhamento = 'center') {
  ctx.font = fonte;
  ctx.fillStyle = cor;
  ctx.textAlign = alinhamento;
  ctx.fillText(texto, x, y);
}

function fundo(ctx) {
  ctx.fillStyle = COR.fundo;
  ctx.fillRect(0, 0, LARGURA, ALTURA);
  // Raios de sol saindo de trás do "87".
  ctx.fillStyle = COR.raio;
  const fatias = 24;
  for (let i = 0; i < fatias; i += 2) {
    const inicio = (i / fatias) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(CENTRO, 930);
    ctx.arc(CENTRO, 930, 1500, inicio, inicio + (Math.PI * 2) / fatias);
    ctx.fill();
  }
}

function bandeirinhas(ctx, x0, x1, y, queda, quantidade, deslocamento) {
  const ponto = (t) => [x0 + (x1 - x0) * t, y + queda * 4 * t * (1 - t)];
  for (let i = 0; i < quantidade; i++) {
    const [ax, ay] = ponto((i + 0.1) / quantidade);
    const [bx, by] = ponto((i + 0.9) / quantidade);
    ctx.fillStyle = FESTIVAS[(i + deslocamento) % FESTIVAS.length];
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + 92);
    ctx.lineTo((ax + bx) / 2, (ay + by) / 2 + 62);
    ctx.lineTo(ax, ay + 92);
    ctx.fill();
  }
  ctx.strokeStyle = COR.roxo;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.quadraticCurveTo((x0 + x1) / 2, y + queda * 2, x1, y);
  ctx.stroke();
}

function balao(ctx, x, y, r, cor, balanco) {
  ctx.strokeStyle = COR.roxo;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.3);
  ctx.bezierCurveTo(x + balanco, y + r * 2.2, x - balanco, y + r * 3, x, TOPO_RODAPE + 40);
  ctx.stroke();

  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.18);
  ctx.lineTo(x - r * 0.16, y + r * 1.38);
  ctx.lineTo(x + r * 0.16, y + r * 1.38);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.25);
  ctx.bezierCurveTo(x - r * 0.7, y + r * 0.9, x - r, y + r * 0.4, x - r, y - r * 0.1);
  ctx.bezierCurveTo(x - r, y - r * 0.75, x - r * 0.55, y - r * 1.1, x, y - r * 1.1);
  ctx.bezierCurveTo(x + r * 0.55, y - r * 1.1, x + r, y - r * 0.75, x + r, y - r * 0.1);
  ctx.bezierCurveTo(x + r, y + r * 0.4, x + r * 0.7, y + r * 0.9, x, y + r * 1.25);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.45, y - r * 0.45, r * 0.15, r * 0.32, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

// Posições fixas nas margens, para o confete nunca passar por trás do texto.
const CONFETES = [
  [60, 300, 0.4], [1010, 285, 1.1], [130, 640, 2.2], [945, 655, 0.7], [48, 520, 1.6],
  [1035, 500, 2.8], [235, 760, 0.9], [850, 770, 2.4], [255, 1130, 1.3], [835, 1120, 0.3],
];

function confetes(ctx) {
  CONFETES.forEach(([x, y, angulo], i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angulo);
    ctx.fillStyle = FESTIVAS[i % FESTIVAS.length];
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-19, -8, 38, 16);
    }
    ctx.restore();
  });
}

function nomeDoConvidado(ctx, nome) {
  const { linhas, tamanho } = ajustarNome(
    `${nome},`,
    (texto) => {
      ctx.font = titulo(100);
      return ctx.measureText(texto).width;
    },
    { largura: 900, maximo: 140, maximoDuasLinhas: 104, minimoUmaLinha: 92 },
  );
  const entrelinha = tamanho * 1.08;
  const primeira = 360 + tamanho * 0.35 - ((linhas.length - 1) * entrelinha) / 2;
  linhas.forEach((linha, i) =>
    escrever(ctx, linha, CENTRO, primeira + i * entrelinha, titulo(tamanho), COR.rosa));
}

function mensagem(ctx) {
  festa.mensagem.forEach((linha, i) =>
    escrever(ctx, linha, CENTRO, 560 + i * 68, corpo(56), COR.roxo));
  escrever(ctx, festa.chamada, CENTRO, 735, corpo(56), COR.roxo);

  ctx.save();
  ctx.font = titulo(400);
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = COR.roxo;
  ctx.lineWidth = 56;
  ctx.strokeText(festa.idade, CENTRO, 1074);
  ctx.strokeStyle = COR.branco;
  ctx.lineWidth = 28;
  ctx.strokeText(festa.idade, CENTRO, 1074);
  ctx.restore();
  escrever(ctx, festa.idade, CENTRO, 1074, titulo(400), COR.rosa);
  escrever(ctx, festa.anos, CENTRO, 1200, titulo(104), COR.roxo);

  // "da" menor, na mesma linha do nome da aniversariante.
  ctx.font = corpo(56);
  const larguraDa = ctx.measureText('da ').width;
  ctx.font = titulo(108);
  const inicio = CENTRO - (larguraDa + ctx.measureText(festa.aniversariante).width) / 2;
  escrever(ctx, 'da ', inicio, 1312, corpo(56), COR.roxo, 'left');
  escrever(ctx, festa.aniversariante, inicio + larguraDa, 1312, titulo(108), COR.rosa, 'left');
}

function iconeCalendario(ctx, x, y) {
  ctx.fillStyle = COR.fundo;
  ctx.beginPath();
  ctx.roundRect(x - 30, y - 26, 60, 56, 10);
  ctx.fill();
  ctx.fillRect(x - 18, y - 38, 9, 18);
  ctx.fillRect(x + 9, y - 38, 9, 18);
  ctx.fillStyle = COR.roxo;
  ctx.fillRect(x - 21, y - 8, 42, 7);
  ctx.fillRect(x - 17, y + 8, 12, 12);
  ctx.fillRect(x + 5, y + 8, 12, 12);
}

function iconeRelogio(ctx, x, y) {
  ctx.fillStyle = COR.fundo;
  ctx.beginPath();
  ctx.arc(x, y, 33, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COR.roxo;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - 18);
  ctx.lineTo(x, y);
  ctx.lineTo(x + 13, y + 8);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function iconeLocal(ctx, x, y) {
  ctx.fillStyle = COR.fundo;
  ctx.beginPath();
  ctx.arc(x, y - 10, 28, Math.PI * 0.85, Math.PI * 0.15);
  ctx.lineTo(x, y + 38);
  ctx.fill();
  ctx.fillStyle = COR.roxo;
  ctx.beginPath();
  ctx.arc(x, y - 10, 11, 0, Math.PI * 2);
  ctx.fill();
}

function rodape(ctx) {
  ctx.fillStyle = COR.roxo;
  ctx.fillRect(0, TOPO_RODAPE + 30, LARGURA, ALTURA - TOPO_RODAPE);
  for (let x = 45; x < LARGURA; x += 90) {
    ctx.beginPath();
    ctx.arc(x, TOPO_RODAPE + 32, 45, Math.PI, 0);
    ctx.fill();
  }
  const margem = 170;
  iconeCalendario(ctx, 110, 1507);
  escrever(ctx, festa.data, margem, 1530, corpo(64), COR.branco, 'left');
  iconeRelogio(ctx, 850, 1507);
  escrever(ctx, festa.hora, 900, 1530, corpo(64), COR.branco, 'left');
  iconeLocal(ctx, 110, 1643);
  escrever(ctx, festa.local, margem, 1665, corpo(64), COR.branco, 'left');
  festa.endereco.forEach((linha, i) =>
    escrever(ctx, linha, margem, 1740 + i * 62, corpo(46), COR.branco, 'left'));
}

export function desenharConvite(canvas, nome) {
  canvas.width = LARGURA;
  canvas.height = ALTURA;
  const ctx = canvas.getContext('2d');
  fundo(ctx);
  bandeirinhas(ctx, 0, 540, 20, 55, 6, 0);
  bandeirinhas(ctx, 540, 1080, 20, 55, 6, 2);
  confetes(ctx);
  balao(ctx, 120, 860, 88, COR.turquesa, 26);
  balao(ctx, 215, 985, 62, COR.laranja, -18);
  balao(ctx, 960, 860, 88, COR.violeta, -26);
  balao(ctx, 865, 985, 62, COR.turquesa, 18);
  nomeDoConvidado(ctx, nome);
  mensagem(ctx);
  rodape(ctx);
}
