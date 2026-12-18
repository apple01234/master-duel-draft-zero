import { scoreOf, type Match } from "./match";

type Paint = CanvasRenderingContext2D;
type Fill = string | CanvasGradient;
export type Artwork = "overlay" | "waiting" | "broadcast";

function gradient(ctx: Paint, x1: number, x2: number, ...colors: string[]) {
  const paint = ctx.createLinearGradient(x1, 0, x2, 0);
  colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
  return paint;
}

function polygon(ctx: Paint, fill: Fill, ...points: number[]) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function label(ctx: Paint, text: string, x: number, y: number, font: string, color: Fill, maxWidth: number) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxWidth);
}

// Work in 1600x200 coordinates, independent of the preview's CSS size.
function strip(ctx: Paint, match: Match, rounds: number[] | null) {
  const score = rounds && scoreOf(rounds);
  const edge = gradient(ctx, 0, 1600, "#69ebff", "#498aff", "#eff3ff", "#9c60ff", "#ee98ff");
  polygon(ctx, edge, 12, 29, 1588, 29, 1521, 169, 79, 169);
  polygon(ctx, gradient(ctx, 22, 1578, "#143574", "#10172e", "#0b0e21", "#18112c", "#46216f"),
    19, 33, 1581, 33, 1518, 165, 82, 165);
  for (const mirrored of [false, true]) {
    ctx.save();
    if (mirrored) { ctx.translate(1600, 0); ctx.scale(-1, 1); }
    const color = mirrored ? "#ce8cff" : "#6edaff";
    polygon(ctx, color, 31, 33, 55, 33, 117, 165, 93, 165);
    polygon(ctx, color, 63, 33, 70, 33, 132, 165, 125, 165);
    if (score) {
      polygon(ctx, color, 563, 19, 767, 19, 728, 180, 609, 180);
      polygon(ctx, gradient(ctx, 563, 765, mirrored ? "#7430ae" : "#1c5ee3", "#141630"),
        569, 23, 767, 23, 727, 176, 612, 176);
    }
    ctx.restore();
  }
  polygon(ctx, edge, 800, 2, 907, 32, 881, 156, 800, 198, 719, 156, 693, 32);
  polygon(ctx, "#131631", 800, 7, 902, 35, 877, 153, 800, 193, 723, 153, 698, 35);
  label(ctx, "VS", 800, 105, "900 68px Saira", edge, 132);
  for (const [index, team] of [match.left, match.right].entries()) {
    const center = score ? 346 : 401;
    label(ctx, team, index ? 1600 - center : center, 105, '775 58px "Pretendard Variable"', "#fff", score ? 414 : 535);
  }
  if (score) {
    label(ctx, String(score.left), 648, 111, "780 105px Saira", "#fff", 98);
    label(ctx, String(score.right), 952, 111, "780 105px Saira", "#fff", 98);
  }
}

function image(src: string) {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
}

let artwork: Promise<HTMLImageElement[]> | undefined;
export async function getPainter(mode: Artwork) {
  const [scene] = await Promise.all([
    mode === "overlay" ? null : (artwork ??= Promise.all([image("/arena.webp"), image("/draft-zero.webp")])
      .catch(error => { artwork = undefined; throw error; })),
    document.fonts.load('775 58px "Pretendard Variable"'),
    document.fonts.load("800 90px Saira"),
  ]);
  return (canvas: HTMLCanvasElement, match: Match, rounds: number[]) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("이미지를 그릴 수 없어요.");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!scene) {
      strip(ctx, match, rounds);
      return;
    }
    const [background, wordmark] = scene;
    ctx.fillStyle = "#080912";
    ctx.fillRect(0, 0, 1920, 1080);
    ctx.drawImage(background, 0, 0, 1920, 925);
    const fade = ctx.createLinearGradient(0, 684, 0, 925);
    fade.addColorStop(0, "#08091200");
    fade.addColorStop(1, "#080912");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 684, 1920, 244);
    ctx.save();
    ctx.shadowColor = "#020416";
    ctx.shadowBlur = 25;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(wordmark, 483, 118, 954, 347);
    ctx.letterSpacing = "6px";
    label(ctx, "마스터 듀얼 드래프트 제로", 960, 493, '650 36px "Pretendard Variable"', "#e5e8ff", 770);
    ctx.restore();
    ctx.save();
    ctx.translate(160, 599);
    strip(ctx, match, mode === "waiting" ? null : rounds);
    ctx.restore();
    const { phase, winner } = scoreOf(rounds);
    const status = mode === "waiting" ? "잠시 후 경기가 시작돼요" :
      winner === null ? (phase === "결정전" ? "2 : 2  결정전" : phase) : `${winner === 0 ? match.left : match.right} 승리`;
    label(ctx, status, 960, 902, '720 48px "Pretendard Variable"', "#f2f2ff", 1180);
    ctx.fillStyle = gradient(ctx, 741, 1179, "#468cff00", "#5e9fff", "#da92ff", "#9455ff00");
    ctx.fillRect(741, 973, 438, 3);
  };
}
