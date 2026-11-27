// Hearth & Ledger — small canvas charts, drawn by hand, no libraries.
// Every chart reads its numbers from the caller so the same code draws the
// dashboard donut, the six-month bars and the planner split.

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}
export function moneyCents(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = heightCss + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, widthCss, heightCss);
  return { ctx, w: widthCss, h: heightCss };
}

export function drawDonut(canvas, slices) {
  // slices: [{ label, value, color }]; zero-value slices are skipped.
  const { ctx, w, h } = setupCanvas(canvas, 240);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = w / 2, cy = h / 2, outer = 96, inner = 58;
  if (total <= 0) {
    ctx.fillStyle = '#5b6b62';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Nothing spent yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22302a';
  ctx.font = '700 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(money(total), cx, cy - 2);
  ctx.fillStyle = '#5b6b62';
  ctx.font = '13px sans-serif';
  ctx.fillText('spent in all', cx, cy + 18);
}

export function drawMonthBars(canvas, rows) {
  // rows: [{ month, income, spent }]. Two bars per month, income in green,
  // spending in amber, with the month under each pair.
  const { ctx, w, h } = setupCanvas(canvas, 260);
  const top = 18, bottom = h - 30;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const slot = w / rows.length;
  const barW = Math.min(26, slot / 4);
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  rows.forEach((r, i) => {
    const centre = slot * i + slot / 2;
    const incomeH = ((bottom - top) * r.income) / max;
    const spentH = ((bottom - top) * r.spent) / max;
    ctx.fillStyle = '#1e5c46';
    ctx.fillRect(centre - barW - 3, bottom - incomeH, barW, incomeH);
    ctx.fillStyle = '#d98e2b';
    ctx.fillRect(centre + 3, bottom - spentH, barW, spentH);
    ctx.fillStyle = '#5b6b62';
    ctx.fillText(r.month, centre, h - 8);
    ctx.fillStyle = '#22302a';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(money(r.spent), centre + 3 + barW / 2, bottom - spentH - 5);
    ctx.font = '12px sans-serif';
  });
  ctx.strokeStyle = '#e3dcc9';
  ctx.beginPath();
  ctx.moveTo(0, bottom + 0.5);
  ctx.lineTo(w, bottom + 0.5);
  ctx.stroke();
}
