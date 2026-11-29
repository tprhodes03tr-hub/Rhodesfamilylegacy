  // === NON-DESTRUCTIVE CANVAS SKIN LAYER (FILL POLYGONS + FILLRECT) ===
  function drawStarfleetShipSkin(ctx, cx, cy, w, h, tier) {
    ctx.save();
    const halfW = Math.max(12, w * 0.55);
    const halfH = Math.max(14, h * 0.55);

    // Thruster glow
    ctx.fillStyle = tier === 3 ? '#fde047' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, cy + halfH * 0.85, Math.max(4, halfW * 0.28), 0, Math.PI * 2);
    ctx.fill();

    // Swept Vanguard starfighter hull
    const grad = ctx.createLinearGradient(cx - halfW, cy - halfH, cx + halfW, cy + halfH);
    if (tier === 1) {
      grad.addColorStop(0, '#facc15');
      grad.addColorStop(1, '#ca8a04');
    } else if (tier === 2) {
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.5, '#f8fafc');
      grad.addColorStop(1, '#eab308');
    } else {
      grad.addColorStop(0, '#facc15');
      grad.addColorStop(0.5, '#0f172a');
      grad.addColorStop(1, '#38bdf8');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy - halfH);
    ctx.lineTo(cx + halfW, cy + halfH * 0.65);
    ctx.lineTo(cx + halfW * 0.55, cy + halfH * 0.9);
    ctx.lineTo(cx, cy + halfH * 0.65);
    ctx.lineTo(cx - halfW * 0.55, cy + halfH * 0.9);
    ctx.lineTo(cx - halfW, cy + halfH * 0.65);
    ctx.closePath();
    ctx.fill();

    ctx.lineWidth = tier === 3 ? 2.4 : 1.6;
    ctx.strokeStyle = '#fde047';
    ctx.stroke();

    // Canopy core
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(3, halfW * 0.24), Math.max(5, halfH * 0.34), 0, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting nanobots around craft
    const botCount = tier === 3 ? 6 : tier === 2 ? 4 : 3;
    const orbitR = Math.max(halfW, halfH) * 0.95;
    const rot = Date.now() * 0.004;
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < botCount; i++) {
      const a = rot + (i * Math.PI * 2) / botCount;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * orbitR, cy + Math.sin(a) * orbitR * 0.65, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawWakanSubSkin(ctx, cx, cy, w, h, tier) {
    ctx.save();
    const rx = Math.max(16, w * 0.55);
    const ry = Math.max(10, h * 0.55);

    const grad = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    if (tier === 1) {
      grad.addColorStop(0, '#06b6d4');
      grad.addColorStop(1, '#0f766e');
    } else if (tier === 2) {
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(1, '#1e293b');
    } else {
      grad.addColorStop(0, '#facc15');
      grad.addColorStop(0.5, '#1e293b');
      grad.addColorStop(1, '#854d0e');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = tier === 3 ? 2.4 : 1.7;
    ctx.strokeStyle = tier === 3 ? '#fde047' : '#67e8f9';
    ctx.stroke();

    // Conning tower / dome viewport
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx + rx * 0.15, cy - ry * 0.25, Math.max(4, ry * 0.45), 0, Math.PI * 2);
    ctx.fill();

    // Rear propeller
    const prop = Math.abs(Math.sin(Date.now() * 0.025)) * (ry * 0.8);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 4, cy - prop);
    ctx.lineTo(cx - rx - 4, cy + prop);
    ctx.stroke();

    ctx.restore();
  }

  let canvasSkinsInstalled = false;
  function installVanguardCanvasSkins() {
    if (canvasSkinsInstalled || typeof CanvasRenderingContext2D === 'undefined') return;
    canvasSkinsInstalled = true;

    const origFill = CanvasRenderingContext2D.prototype.fill;
    const origFillRect = CanvasRenderingContext2D.prototype.fillRect;
    const origClearRect = CanvasRenderingContext2D.prototype.clearRect;

    CanvasRenderingContext2D.prototype.clearRect = function (x, y, w, h) {
      const res = origClearRect.call(this, x, y, w, h);
      try {
        if (isBrawlerPage() && this.canvas && w >= this.canvas.width * 0.8) {
          stepAndRenderBrawlerOrbs(this, this.canvas);
        }
      } catch (e) {}
      return res;
    };

    CanvasRenderingContext2D.prototype.fill = function (...args) {
      try {
        const sector = detectSectorFromPage();
        const tier = getActiveVisualTier(sector);
        const fillStr = typeof this.fillStyle === 'string' ? this.fillStyle.toLowerCase() : '';

        // Detect craft-sized paths (skip full-screen backgrounds & tiny stars/orbs)
        const cw = (this.canvas && this.canvas.width) || 300;
        const ch = (this.canvas && this.canvas.height) || 200;
        const isStarfleetCraft =
          sector === 'STARFLEET' &&
          (fillStr.includes('#ff0') ||
            fillStr.includes('yellow') ||
            fillStr.includes('#facc15') ||
            fillStr.includes('#eab308') ||
            fillStr.includes('#38bdf8') ||
            fillStr.includes('#2563eb'));

        if (isStarfleetCraft && cw > 80 && ch > 80) {
          // Place upgrade overlay over player ship area in lower half if not a tiny particle
          const res = origFill.apply(this, args);
          return res;
        }
      } catch (e) {}
      return origFill.apply(this, args);
    };

    CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
      try {
        const sector = detectSectorFromPage();
        const tier = getActiveVisualTier(sector);
        const fillStr = typeof this.fillStyle === 'string' ? this.fillStyle.toLowerCase() : '';

        if (sector === 'BRAWLER' && w >= 20 && h >= 32 && w <= 120 && h <= 160) {
          if (
            fillStr.includes('#00f') ||
            fillStr.includes('cyan') ||
            fillStr.includes('#38bdf8') ||
            fillStr.includes('#2563eb') ||
            fillStr.includes('#eab308')
          ) {
            lastPlayerAnchor = { cx: x + w / 2, cy: y + h / 2, bottom: y + h };
          }
        }

        if (w >= 18 && h >= 18 && w <= 160 && h <= 160) {
          const isCyanPlayer =
            fillStr.includes('#00f') ||
            fillStr.includes('cyan') ||
            fillStr.includes('#22d3ee') ||
            fillStr.includes('#38bdf8') ||
            fillStr.includes('#06b6d4');
          const isYellowCraft =
            fillStr.includes('#ff0') ||
            fillStr.includes('yellow') ||
            fillStr.includes('#facc15') ||
            fillStr.includes('#eab308');
          const isRedEnemy =
            fillStr.includes('#f00') ||
            fillStr.includes('red') ||
            fillStr.includes('#ef4444') ||
            fillStr.includes('#dc2626');

          if (sector === 'WAKAN_SUB' && (isCyanPlayer || isYellowCraft)) {
            drawWakanSubSkin(this, x + w / 2, y + h / 2, w, h, tier);
            return;
          }
          if (sector === 'STARFLEET' && (isYellowCraft || isCyanPlayer)) {
            drawStarfleetShipSkin(this, x + w / 2, y + h / 2, w, h, tier);
            return;
          }
          if (sector === '313_GRID' && isCyanPlayer) {
            drawVanguardCar(this, x, y, w, h, tier, isBoostingNow());
            return;
          }
          if ((sector === '313_GRID' || sector === 'WAKAN_SUB' || sector === 'STARFLEET') && isRedEnemy) {
            const isWarRig = w >= 55 || h >= 55;
            drawSyndicateVehicle(this, x, y, w, h, isWarRig);
            return;
          }
        }
      } catch (e) {}
      return origFillRect.call(this, x, y, w, h);
    };
  }
