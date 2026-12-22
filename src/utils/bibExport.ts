export interface ConfirmedBibData {
  registrationId: string;
  participantName: string;
  category: string;
  school?: string;
}

/**
 * Generates and downloads a high-resolution (1600×1040) PNG Race Bib
 * matching the official DELFORD Marathon bib design.
 */
export function downloadRaceBibPng(bib: ConfirmedBibData): void {
  const width = 1600;
  const height = 1040;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep navy outer shell
  ctx.fillStyle = '#0A1628';
  ctx.fillRect(0, 0, width, height);

  // Inner white race bib card
  const pad = 48;
  const bx = pad;
  const by = pad;
  const bw = width - pad * 2;
  const bh = height - pad * 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx, by, bw, bh);

  // Orange top athletic border
  ctx.fillStyle = '#D94E00';
  ctx.fillRect(bx, by, bw, 28);

  // Corner pin holes (authentic bib detail)
  const pinPositions = [
    [bx + 46, by + 68],
    [bx + bw - 46, by + 68],
    [bx + 46, by + bh - 46],
    [bx + bw - 46, by + bh - 46],
  ];
  for (const [px, py] of pinPositions) {
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#E5E7EB';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#9CA3AF';
    ctx.stroke();
  }

  // Brand header band
  ctx.fillStyle = '#0B3B75';
  ctx.font = '800 54px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DELFORD MARATHON', width / 2, by + 132);

  ctx.fillStyle = '#4B5563';
  ctx.font = '700 22px "Montserrat", Arial, sans-serif';
  ctx.fillText('DELFORD PUBLIC SCHOOL  •  OFFICIAL RACE BIB', width / 2, by + 172);

  // Confirmed green badge bar
  const badgeW = 360;
  const badgeH = 52;
  ctx.fillStyle = '#E2F3EA';
  ctx.fillRect((width - badgeW) / 2, by + 206, badgeW, badgeH);
  ctx.strokeStyle = '#157A4B';
  ctx.lineWidth = 2;
  ctx.strokeRect((width - badgeW) / 2, by + 206, badgeW, badgeH);
  ctx.fillStyle = '#157A4B';
  ctx.font = '800 22px "Montserrat", Arial, sans-serif';
  ctx.fillText('✓  CONFIRMED', width / 2, by + 240);

  // Divider
  ctx.fillStyle = '#E2DDD2';
  ctx.fillRect(bx + 100, by + 292, bw - 200, 3);

  // Registration ID (hero bib number)
  ctx.fillStyle = '#4B5563';
  ctx.font = '700 22px "Montserrat", Arial, sans-serif';
  ctx.fillText('OFFICIAL BIB ID', width / 2, by + 356);

  ctx.fillStyle = '#0B3B75';
  ctx.font = '800 132px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
  ctx.fillText(bib.registrationId, width / 2, by + 488);

  // Participant name
  ctx.fillStyle = '#0A1628';
  const upperName = bib.participantName.toUpperCase();
  const maxNameWidth = bw - 220;
  let nameFont = 72;
  ctx.font = `800 ${nameFont}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  while (ctx.measureText(upperName).width > maxNameWidth && nameFont > 38) {
    nameFont -= 4;
    ctx.font = `800 ${nameFont}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  }
  ctx.fillText(upperName, width / 2, by + 592);

  // Category strip
  const catBoxW = 740;
  const catBoxH = 84;
  ctx.fillStyle = '#F7F5F0';
  ctx.fillRect((width - catBoxW) / 2, by + 638, catBoxW, catBoxH);
  ctx.fillStyle = '#D94E00';
  ctx.fillRect((width - catBoxW) / 2, by + 638, 12, catBoxH);

  ctx.fillStyle = '#157A4B';
  ctx.font = '700 20px "Montserrat", Arial, sans-serif';
  ctx.fillText('RACE CATEGORY', width / 2, by + 670);

  ctx.fillStyle = '#0A1628';
  ctx.font = '800 34px "Manrope", Arial, sans-serif';
  ctx.fillText(bib.category.toUpperCase(), width / 2, by + 706);

  // Checkered bottom accent strip inside bib
  const stripY = by + bh - 122;
  const sq = 24;
  const cols = Math.ceil(bw / sq);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#0A1628' : '#FFFFFF';
      const drawW = Math.min(sq, bx + bw - (bx + c * sq));
      ctx.fillRect(bx + c * sq, stripY + r * sq, drawW, sq);
    }
  }

  // Tagline footer inside bib
  ctx.fillStyle = '#4B5563';
  ctx.font = '600 20px "Inter", Arial, sans-serif';
  ctx.fillText(
    'Run Together. Grow Together. Inspire Together.  •  www.DelfordSchool.com',
    width / 2,
    by + bh - 34
  );

  const safeId = bib.registrationId.replace(/[^A-Za-z0-9\-_]/g, '');
  const link = document.createElement('a');
  link.download = `DELFORD-MARATHON-BIB-${safeId || 'CONFIRMED'}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
