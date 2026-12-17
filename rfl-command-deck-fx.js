/**
 * Rhodes Family Legacy — 3D Command Deck Sci-Fi FX Overlay
 * File: rfl-command-deck-fx.js
 * Standalone visual & audio enhancer (safe drop-in; does not modify Games.html logic).
 */
(function () {
  if (window.__RFL_COMMAND_DECK_FX__) return;
  window.__RFL_COMMAND_DECK_FX__ = true;

  // Inject CSS for holographic scanlines, sweep beam, corner brackets & HUD telemetry
  const style = document.createElement('style');
  style.id = 'rfl-fx-styles';
  style.textContent = `
    #rfl-holo-overlay {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 9000;
      overflow: hidden;
      font-family: 'Courier New', monospace;
    }

    /* Subtle CRT/Hologram Scanlines */
    #rfl-holo-scanlines {
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        to bottom,
        rgba(0, 240, 255, 0.03) 0px,
        rgba(0, 240, 255, 0.03) 1px,
        transparent 1px,
        transparent 3px
      );
      opacity: 0.7;
    }

    /* Vertical Radar Sweep Band */
    #rfl-holo-sweep {
      position: absolute;
      left: 0;
      right: 0;
      height: 120px;
      background: linear-gradient(
        to bottom,
        transparent,
        rgba(0, 229, 255, 0.08) 50%,
        rgba(255, 204, 0, 0.14) 85%,
        transparent
      );
      animation: rflSweep 7s linear infinite;
    }

    @keyframes rflSweep {
      0%   { transform: translateY(-140px); }
      100% { transform: translateY(110vh); }
    }

    /* Vignette Rim Glow */
    #rfl-holo-vignette {
      position: absolute;
      inset: 0;
      box-shadow:
        inset 0 0 80px rgba(0, 195, 255, 0.18),
        inset 0 0 18px rgba(0, 240, 255, 0.25);
    }

    /* Tactical Corner Brackets */
    .rfl-bracket {
      position: absolute;
      width: 34px;
      height: 34px;
      border: 2px solid rgba(0, 238, 255, 0.75);
      filter: drop-shadow(0 0 6px rgba(0, 238, 255, 0.6));
    }
    .rfl-tl { top: 14px; left: 14px; border-right: none; border-bottom: none; }
    .rfl-tr { top: 14px; right: 14px; border-left: none; border-bottom: none; }
    .rfl-bl { bottom: 14px; left: 14px; border-right: none; border-top: none; }
    .rfl-br { bottom: 14px; right: 14px; border-left: none; border-top: none; }

    /* Compact Micro-Telemetry Readouts */
    .rfl-telemetry {
      position: absolute;
      font-size: 11px;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: rgba(0, 238, 255, 0.85);
      text-shadow: 0 0 6px rgba(0, 238, 255, 0.6);
      padding: 4px 8px;
      background: rgba(2, 16, 28, 0.45);
      border-left: 2px solid rgba(255, 204, 0, 0.85);
    }
    #rfl-tel-top {
      top: 18px;
      left: 56px;
    }
    #rfl-tel-bottom {
      bottom: 18px;
      right: 56px;
      border-left: none;
      border-right: 2px solid rgba(255, 204, 0, 0.85);
    }

    /* Alert Flash State */
    #rfl-holo-overlay.rfl-alert #rfl-holo-vignette {
      box-shadow:
        inset 0 0 90px rgba(255, 196, 0, 0.28),
        inset 0 0 24px rgba(255, 196, 0, 0.45);
    }
    #rfl-holo-overlay.rfl-alert .rfl-bracket {
      border-color: rgba(255, 204, 0, 0.9);
    }
  `;
  document.head.appendChild(style);

  // Build Overlay DOM
  const overlay = document.createElement('div');
  overlay.id = 'rfl-holo-overlay';
  overlay.innerHTML = `
    <div id="rfl-holo-scanlines"></div>
    <div id="rfl-holo-sweep"></div>
    <div id="rfl-holo-vignette"></div>
    <div class="rfl-bracket rfl-tl"></div>
    <div class="rfl-bracket rfl-tr"></div>
    <div class="rfl-bracket rfl-bl"></div>
    <div class="rfl-bracket rfl-br"></div>
    <div class="rfl-telemetry" id="rfl-tel-top">GRID // ONLINE • 313-WAKAN-ORBIT</div>
    <div class="rfl-telemetry" id="rfl-tel-bottom">SYNC: <span id="rfl-fx-clock">--:--:--</span></div>
  `;
  document.body.appendChild(overlay);

  // Live Clock Update
  const clockEl = document.getElementById('rfl-fx-clock');
  setInterval(() => {
    const now = new Date();
    if (clockEl) {
      clockEl.textContent = now.toTimeString().split(' ')[0];
    }
  }, 1000);

  // Lightweight Web Audio Lock-On Chime
  function playLockChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch (e) {
      // Ignore if browser blocks autoplay audio before first tap
    }
  }

  // Trigger brief golden alert pulse & chime whenever a user clicks a button/node
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (target && (target.tagName === 'BUTTON' || target.closest('button') || target.closest('a'))) {
      overlay.classList.add('rfl-alert');
      playLockChime();
      setTimeout(() => overlay.classList.remove('rfl-alert'), 450);
    }
  });

  // Optional global helper so other bridge scripts can update the top readout
  window.RFLCommandDeckFX = {
    setStatus(text, alertMode = false) {
      const el = document.getElementById('rfl-tel-top');
      if (el) el.textContent = text;
      overlay.classList.toggle('rfl-alert', !!alertMode);
    },
    pulseAlert(ms = 600) {
      overlay.classList.add('rfl-alert');
      playLockChime();
      setTimeout(() => overlay.classList.remove('rfl-alert'), ms);
    }
  };
})();
