// Canvas charts for Hearth Ledger, drawn with the 2D API and no library.
// Colours match the site palette so the charts look like part of the page.

export const palette = [
  '#1e4d3a', '#c96f4a', '#d9a441', '#4a7d8c', '#7a9e6d',
  '#8c5a7a', '#b08954', '#5d6b8a', '#a34d3d', '#6d8a5f',
  '#2f6f5e', '#c08a3e',
];

function setupCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

// Donut of planned spending by category, with the total in the middle.
export function drawDonut(canvas, slices, centreLabel, centreValue) {
  const { ctx, width, height } = setupCanvas(canvas);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  slices.forEach((slice, index) => {
    const sweep = total > 0 ? (slice.value / total) * Math.PI * 2 : 0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = palette[index % palette.length];
    ctx.fill();
    angle += sweep;
  });
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22302a';
  ctx.textAlign = 'center';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(centreLabel, cx, cy - 8);
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(centreValue, cx, cy + 16);
}

// Horizontal bars comparing planned vs actual for each category.
export function drawBars(canvas, rows) {
  const { ctx, width, height } = setupCanvas(canvas);
  const max = Math.max(1, ...rows.map((row) => Math.max(row.planned, row.actual)));
  const rowHeight = height / rows.length;
  const barHeight = 9;
  ctx.textAlign = 'left';
  rows.forEach((row, index) => {
    const y = index * rowHeight + rowHeight / 2;
    ctx.fillStyle = '#22302a';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText(row.label, 0, y - 12);
    const trackWidth = width - 110;
    const plannedWidth = (row.planned / max) * trackWidth;
    const actualWidth = (row.actual / max) * trackWidth;
    ctx.fillStyle = '#e7e0d0';
    ctx.fillRect(0, y - 4, trackWidth, barHeight);
    ctx.fillStyle = '#1e4d3a';
    ctx.fillRect(0, y - 4, plannedWidth, barHeight);
    ctx.fillStyle = row.actual > row.planned ? '#c96f4a' : '#4a7d8c';
    ctx.fillRect(0, y + 7, actualWidth, barHeight);
    ctx.fillStyle = '#6f6a5e';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('$' + row.planned.toLocaleString('en-US'), trackWidth + 8, y + 4);
    ctx.fillText('$' + row.actual.toLocaleString('en-US'), trackWidth + 8, y + 15);
  });
}
