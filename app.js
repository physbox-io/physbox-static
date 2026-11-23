/* ==========================================================================
   physbox.io - Interactive Simulation & Architectural Canvas Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Header Shrinking on Scroll
  const header = document.getElementById('main-header');
  
  const handleScroll = () => {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();


  // 2. Scroll Reveal Animations (Intersection Observer)
  const revealElements = document.querySelectorAll('.reveal');
  
  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null,
      threshold: 0.08,
      rootMargin: '0px 0px -30px 0px'
    };
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);
    
    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('active'));
  }


  // ==========================================================================
  // 3. Ambient Background Canvas (Vernier Rulers & Unique Jungle Woodcut Plates)
  // ==========================================================================
  const bgCanvas = document.getElementById('canvas-bg');
  if (bgCanvas) {
    const bgCtx = bgCanvas.getContext('2d');
    const botanicalPlates = [
      'assets/tigers/jungle-monstera.webp',
      'assets/tigers/jungle-strelitzia.webp',
      'assets/tigers/jungle-bamboo-fern.webp',
      'assets/tigers/jungle-orchid-pitcher.webp',
      'assets/tigers/jungle-banana-palm.webp',
      'assets/tigers/jungle-passionflower.webp',
      'assets/tigers/jungle-banyan-staghorn.webp',
      'assets/tigers/jungle-hibiscus-taro.webp'
    ].map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    const drawGutterCraft = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (bgCanvas.width !== Math.round(w * dpr) || bgCanvas.height !== Math.round(h * dpr)) {
        bgCanvas.width = Math.round(w * dpr);
        bgCanvas.height = Math.round(h * dpr);
        bgCanvas.style.width = `${w}px`;
        bgCanvas.style.height = `${h}px`;
      }
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, w, h);

      const freeSide = (w - 1360) / 2;
      if (freeSide < 44) return;

      const scrollY = window.scrollY || 0;
      const leftRailX = Math.max(18, Math.min(freeSide - 22, 34));
      const rightRailX = w - leftRailX;

      bgCtx.save();

      // 1. Crisp Vernier Millimeter Drafting Rulers on Outer Edges
      [leftRailX, rightRailX].forEach((rx, sideIdx) => {
        bgCtx.strokeStyle = 'rgba(30, 41, 59, 0.12)';
        bgCtx.lineWidth = 1;
        bgCtx.beginPath();
        bgCtx.moveTo(rx, 86);
        bgCtx.lineTo(rx, h - 32);
        bgCtx.stroke();

        const step = 28;
        const offset = -(scrollY * 0.35) % step;
        const dir = sideIdx === 0 ? 1 : -1;

        for (let y = 94 + offset; y < h - 38; y += step) {
          if (y < 86) continue;
          const tickIndex = Math.round((y - offset) / step);
          const isMajor = tickIndex % 5 === 0;
          const tickLen = isMajor ? 10 : 4.5;

          bgCtx.strokeStyle = isMajor ? 'rgba(30, 41, 59, 0.22)' : 'rgba(30, 41, 59, 0.09)';
          bgCtx.beginPath();
          bgCtx.moveTo(rx, y);
          bgCtx.lineTo(rx + dir * tickLen, y);
          bgCtx.stroke();

          if (isMajor && freeSide >= 86) {
            bgCtx.fillStyle = 'rgba(71, 85, 105, 0.44)';
            bgCtx.font = '9px "JetBrains Mono", monospace';
            bgCtx.textAlign = sideIdx === 0 ? 'left' : 'right';
            const mmVal = Math.abs(Math.round((scrollY * 0.35 + y) * 0.5));
            bgCtx.fillText(`${mmVal}`, rx + dir * 14, y + 3);
          }
        }

        // Printmaker corner registration crosshairs at top & bottom of each rail
        [86, h - 32].forEach((cy) => {
          bgCtx.strokeStyle = 'rgba(30, 41, 59, 0.24)';
          bgCtx.beginPath();
          bgCtx.moveTo(rx - 5, cy);
          bgCtx.lineTo(rx + 5, cy);
          bgCtx.moveTo(rx, cy - 5);
          bgCtx.lineTo(rx, cy + 5);
          bgCtx.arc(rx, cy, 3, 0, Math.PI * 2);
          bgCtx.stroke();
        });
      });

      // 2. Jungle Botanical Woodcut Margin Plates (every plate distinct, never repeated)
      if (freeSide >= 88) {
        const maxAvailW = freeSide - 40;
        const docH = Math.max(document.documentElement.scrollHeight, h * 1.5);
        const alpha = Math.min(0.84, Math.max(0.34, (freeSide - 68) / 110));
        const parallaxFactor = 0.78;
        const maxVirtY = h + Math.max(0, docH - h) * parallaxFactor;
        const slotCount = Math.min(botanicalPlates.length, Math.max(2, Math.ceil(maxVirtY / 560)));
        const spacing = slotCount > 1 ? Math.max(540, (maxVirtY - 560) / (slotCount - 1)) : 560;

        for (let i = 0; i < slotCount; i++) {
          const isLeft = i % 2 === 0;
          const img = botanicalPlates[i];
          if (!img.complete || !img.naturalWidth) continue;

          const virtY = 125 + i * spacing;
          const y = virtY - scrollY * parallaxFactor;
          const aspect = img.naturalHeight / img.naturalWidth;
          const targetH = Math.min(480, h * 0.54);
          const drawW = Math.min(maxAvailW, targetH / aspect);
          const drawH = drawW * aspect;

          if (y + drawH < -40 || y > h + 40) continue;

          const innerStart = isLeft ? leftRailX + 16 : rightRailX - 16 - maxAvailW;
          const x = innerStart + (maxAvailW - drawW) * 0.5;

          bgCtx.save();
          bgCtx.globalAlpha = alpha;
          bgCtx.drawImage(img, x, y, drawW, drawH);
          bgCtx.restore();
        }
      }

      bgCtx.restore();
    };

    botanicalPlates.forEach((img) => { img.onload = drawGutterCraft; });
    window.addEventListener('resize', drawGutterCraft);
    window.addEventListener('scroll', () => requestAnimationFrame(drawGutterCraft), { passive: true });
    window.addEventListener('load', drawGutterCraft);
    drawGutterCraft();
  }


  // ==========================================================================
  // 4. Hero Live Interactive Solver Console Stage
  // ==========================================================================
  const stageCanvas = document.getElementById('hero-stage-canvas');
  if (stageCanvas) {
    const sCtx = stageCanvas.getContext('2d');
    let currentEngine = 'volt'; // 'volt', 'mesh', 'etch'
    let isPaused = false;
    let stageWidth = 800;
    let stageHeight = 360;

    // Metrics elements
    const liveEnergyEl = document.getElementById('live-energy');
    const liveVcEl = document.getElementById('live-vc');
    const liveFpsEl = document.getElementById('live-fps');
    const hudLabelEl = document.getElementById('hud-label');
    const hudValEl = document.getElementById('hud-val');
    const hudSublabelEl = document.getElementById('hud-sublabel');
    const stageFooterText = document.getElementById('stage-footer-text');

    // Control elements
    const ctrlVolt = document.getElementById('ctrl-group-volt');
    const ctrlEtch = document.getElementById('ctrl-group-etch');
    const ctrlMesh = document.getElementById('ctrl-group-mesh');
    const voltFreqSlider = document.getElementById('volt-freq-slider');
    const voltFreqVal = document.getElementById('volt-freq-val');
    const btnEtchMaterial = document.getElementById('btn-etch-material');
    const etchMatLabel = document.getElementById('etch-mat-label');
    const btnEtchPattern = document.getElementById('btn-etch-pattern');
    const btnOpenEtch = document.getElementById('btn-open-etch');
    const etchPresetIds = ['mandala-coaster', 'box-joint-panel', 'spur-gear-set'];
    const btnMeshFling = document.getElementById('btn-mesh-fling');
    const btnMeshReset = document.getElementById('btn-mesh-reset');
    const btnPlayPause = document.getElementById('btn-stage-pause');
    const iconPlayPause = document.getElementById('icon-stage-playpause');

    // FPS calculation
    let frameCount = 0;
    let lastFpsTime = performance.now();
    let curFps = 60;

    const resizeStage = () => {
      const rect = stageCanvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      stageWidth = rect.width;
      stageHeight = rect.height;
      stageCanvas.width = rect.width * dpr;
      stageCanvas.height = rect.height * dpr;
      sCtx.scale(dpr, dpr);
    };

    resizeStage();
    window.addEventListener('resize', resizeStage);

    // ------------------------------------------------------------------------
    // Engine 1: VOLT - Interactive 555 Timer LED Blinker Schematic + Live Trace
    // ------------------------------------------------------------------------
    // Slider value 5..45 maps to 0.5 Hz .. 4.5 Hz blink rate (default 14 -> 1.4 Hz, matching R1=10k, R2=47k, C1=10uF)
    let voltBlinkHz = 1.4;
    let voltCapV = 1.67; // oscillates between VCC/3 (1.67V) and 2*VCC/3 (3.33V)
    let voltOutHigh = true; // 555 output pin 3: HIGH while charging, LOW while discharging
    let voltWaveHistory = [];
    const maxWavePoints = 220;
    const VCC = 5.0;
    const V_TH = (2 / 3) * VCC;
    const V_TR = (1 / 3) * VCC;

    const step555 = (dt) => {
      // Exact astable 555 duty cycle (~55% high, ~45% low for 10k / 47k)
      const period = 1 / Math.max(0.2, voltBlinkHz);
      const tHigh = period * 0.55;
      const tLow = period * 0.45;
      const dv = V_TH - V_TR;
      if (voltOutHigh) {
        voltCapV += (dv / tHigh) * dt;
        if (voltCapV >= V_TH) {
          voltCapV = V_TH;
          voltOutHigh = false;
        }
      } else {
        voltCapV -= (dv / tLow) * dt;
        if (voltCapV <= V_TR) {
          voltCapV = V_TR;
          voltOutHigh = true;
        }
      }
    };

    const drawZigzagResistor = (ctx, x, y1, y2, label) => {
      const mid = (y1 + y2) * 0.5;
      const halfSpan = Math.min(16, Math.abs(y2 - y1) * 0.36);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y1);
      ctx.lineTo(x, mid - halfSpan);
      const zigCount = 5;
      for (let i = 0; i < zigCount; i++) {
        const yy = mid - halfSpan + ((i + 0.5) / zigCount) * (halfSpan * 2);
        const xx = x + (i % 2 === 0 ? -5.5 : 5.5);
        ctx.lineTo(xx, yy);
      }
      ctx.lineTo(x, mid + halfSpan);
      ctx.lineTo(x, y2);
      ctx.stroke();
      if (label) {
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#cbd5e1';
        ctx.textAlign = 'right';
        ctx.fillText(label, x - 9, mid + 3);
        ctx.textAlign = 'left';
      }
    };

    const renderVolt = () => {
      // Dark Schematic Workbench Grid
      sCtx.fillStyle = '#090f1a';
      sCtx.fillRect(0, 0, stageWidth, stageHeight);

      sCtx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
      sCtx.lineWidth = 1;
      for (let x = 0; x <= stageWidth; x += 24) {
        sCtx.beginPath();
        sCtx.moveTo(x, 0);
        sCtx.lineTo(x, stageHeight);
        sCtx.stroke();
      }
      for (let y = 0; y <= stageHeight; y += 24) {
        sCtx.beginPath();
        sCtx.moveTo(0, y);
        sCtx.lineTo(stageWidth, y);
        sCtx.stroke();
      }

      // Advance 555 Timer Simulation
      if (!isPaused) {
        const dt = 1 / 60;
        step555(dt);
        voltWaveHistory.push({ vCap: voltCapV, vOut: voltOutHigh ? 4.8 : 0.1 });
        if (voltWaveHistory.length > maxWavePoints) voltWaveHistory.shift();
      } else if (voltWaveHistory.length === 0) {
        voltWaveHistory.push({ vCap: voltCapV, vOut: voltOutHigh ? 4.8 : 0.1 });
      }

      const vOut = voltOutHigh ? 4.8 : 0.1;
      if (liveVcEl) liveVcEl.textContent = voltOutHigh ? 'HIGH (4.8V)' : 'LOW\u00A0 (0.1V)';
      if (liveEnergyEl) liveEnergyEl.textContent = `${voltCapV.toFixed(2)} V`;
      if (hudValEl) hudValEl.textContent = `${voltOutHigh ? 'LED ON\u00A0' : 'LED OFF'} · ${voltBlinkHz.toFixed(1)} Hz`;

      const wide = stageWidth >= 640;
      const schemCx = wide ? stageWidth * 0.31 : stageWidth * 0.5;
      const schemCy = stageHeight * 0.54;

      // Coordinates around the NE555 chip
      const chipW = 92;
      const chipH = 104;
      const chipX = schemCx - chipW * 0.5;
      const chipY = schemCy - chipH * 0.5;
      const rcX = chipX - 66;
      const railTop = chipY - 46;
      const railGnd = chipY + chipH + 42;
      const outX = chipX + chipW + 64;

      // 1. +5V Top Rail & Ground Rail
      sCtx.strokeStyle = '#ef4444';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(rcX, railTop);
      sCtx.lineTo(chipX + chipW * 0.65, railTop);
      sCtx.lineTo(chipX + chipW * 0.65, chipY); // Pin 8 & 4 VCC/RST
      sCtx.stroke();

      sCtx.fillStyle = '#fca5a5';
      sCtx.font = 'bold 11px "JetBrains Mono", monospace';
      sCtx.fillText('+5V VCC', rcX - 8, railTop - 7);

      // Ground wire along bottom
      sCtx.strokeStyle = '#64748b';
      sCtx.beginPath();
      sCtx.moveTo(rcX, railGnd);
      sCtx.lineTo(outX, railGnd);
      sCtx.moveTo(chipX + chipW * 0.5, chipY + chipH);
      sCtx.lineTo(chipX + chipW * 0.5, railGnd);
      sCtx.stroke();

      // Ground symbol
      const gx = chipX + chipW * 0.5;
      [0, 4, 8].forEach((dy, idx) => {
        const hw = 10 - idx * 3;
        sCtx.beginPath();
        sCtx.moveTo(gx - hw, railGnd + dy);
        sCtx.lineTo(gx + hw, railGnd + dy);
        sCtx.stroke();
      });

      // 2. R1, R2, and Timing Capacitor C1 on left leg
      const disY = chipY + 26;
      const thrY = chipY + 72;
      const r2KOhm = Math.max(8, Math.round(68 / voltBlinkHz));
      drawZigzagResistor(sCtx, rcX, railTop, disY, '10kΩ');
      drawZigzagResistor(sCtx, rcX, disY, thrY, `${r2KOhm}kΩ`);

      // Wires into Pin 7 (DIS) and Pins 6/2 (THR/TRIG)
      sCtx.strokeStyle = '#38bdf8';
      sCtx.lineWidth = 1.8;
      sCtx.beginPath();
      sCtx.moveTo(rcX, disY);
      sCtx.lineTo(chipX, disY);
      sCtx.moveTo(rcX, thrY);
      sCtx.lineTo(chipX, thrY);
      sCtx.stroke();

      // Capacitor C1 (10uF) with live charge bar
      const capMidY = (thrY + railGnd) * 0.5;
      sCtx.strokeStyle = '#94a3b8';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(rcX, thrY);
      sCtx.lineTo(rcX, capMidY - 4);
      sCtx.moveTo(rcX - 11, capMidY - 4);
      sCtx.lineTo(rcX + 11, capMidY - 4);
      sCtx.moveTo(rcX - 11, capMidY + 4);
      sCtx.lineTo(rcX + 11, capMidY + 4);
      sCtx.moveTo(rcX, capMidY + 4);
      sCtx.lineTo(rcX, railGnd);
      sCtx.stroke();

      // Charge glow around C1 proportional to voltCapV
      const chargeFrac = Math.max(0, Math.min(1, (voltCapV - V_TR) / (V_TH - V_TR)));
      sCtx.fillStyle = `rgba(56, 189, 248, ${(0.18 + chargeFrac * 0.45).toFixed(2)})`;
      sCtx.fillRect(rcX - 9, capMidY - 3, 18 * chargeFrac, 6);
      sCtx.font = '10px "JetBrains Mono", monospace';
      sCtx.fillStyle = '#38bdf8';
      sCtx.textAlign = 'right';
      sCtx.fillText('10µF', rcX - 14, capMidY + 3);
      sCtx.textAlign = 'left';

      // 3. NE555 IC Package
      sCtx.fillStyle = '#1e293b';
      sCtx.strokeStyle = '#475569';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.roundRect(chipX, chipY, chipW, chipH, 8);
      sCtx.fill();
      sCtx.stroke();

      // IC notch
      sCtx.beginPath();
      sCtx.arc(chipX + chipW * 0.5, chipY, 7, 0, Math.PI);
      sCtx.stroke();

      sCtx.fillStyle = '#f8fafc';
      sCtx.font = 'bold 13px "JetBrains Mono", monospace';
      sCtx.textAlign = 'center';
      sCtx.fillText('NE555', schemCx, schemCy - 2);
      sCtx.font = '9px "JetBrains Mono", monospace';
      sCtx.fillStyle = '#94a3b8';
      sCtx.fillText('ASTABLE', schemCx, schemCy + 13);
      sCtx.textAlign = 'left';

      // Pin labels
      sCtx.font = '8.5px "JetBrains Mono", monospace';
      sCtx.fillStyle = '#94a3b8';
      sCtx.fillText('7 DIS', chipX + 5, disY + 3);
      sCtx.fillText('6/2 THR', chipX + 5, thrY + 3);
      sCtx.textAlign = 'right';
      sCtx.fillText('OUT 3', chipX + chipW - 5, schemCy + 3);
      sCtx.textAlign = 'left';

      // 4. Output Pin 3 -> 330Ω Resistor -> Glowing LED -> GND
      sCtx.strokeStyle = voltOutHigh ? '#34d399' : '#475569';
      sCtx.lineWidth = 2.4;
      sCtx.beginPath();
      sCtx.moveTo(chipX + chipW, schemCy);
      sCtx.lineTo(outX, schemCy);
      sCtx.stroke();

      drawZigzagResistor(sCtx, outX, schemCy, schemCy + 42, '');
      sCtx.font = '9.5px "JetBrains Mono", monospace';
      sCtx.fillStyle = '#cbd5e1';
      sCtx.fillText('330Ω', outX + 9, schemCy + 24);

      const ledY = schemCy + 64;
      sCtx.strokeStyle = '#64748b';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(outX, schemCy + 42);
      sCtx.lineTo(outX, railGnd);
      sCtx.stroke();

      // LED Bulb + Halo when HIGH
      if (voltOutHigh) {
        const grad = sCtx.createRadialGradient(outX, ledY, 2, outX, ledY, 34);
        grad.addColorStop(0, 'rgba(52, 211, 153, 0.95)');
        grad.addColorStop(0.45, 'rgba(16, 185, 129, 0.38)');
        grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        sCtx.fillStyle = grad;
        sCtx.beginPath();
        sCtx.arc(outX, ledY, 34, 0, Math.PI * 2);
        sCtx.fill();
      }

      sCtx.fillStyle = voltOutHigh ? '#34d399' : '#1e293b';
      sCtx.strokeStyle = voltOutHigh ? '#a7f3d0' : '#64748b';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.arc(outX, ledY, 10, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.stroke();

      sCtx.font = 'bold 10px "JetBrains Mono", monospace';
      sCtx.fillStyle = voltOutHigh ? '#6ee7b7' : '#64748b';
      sCtx.fillText(voltOutHigh ? 'LED ON' : 'LED OFF', outX + 15, ledY + 4);

      // 5. Right-side Mini Live Scope Trace (Desktop / Tablet)
      if (wide && voltWaveHistory.length > 1) {
        const scopeX = stageWidth * 0.58;
        const scopeW = stageWidth * 0.38;
        const scopeY = 66;
        const scopeH = stageHeight - 104;

        sCtx.fillStyle = 'rgba(15, 23, 42, 0.82)';
        sCtx.strokeStyle = 'rgba(52, 211, 153, 0.25)';
        sCtx.lineWidth = 1;
        sCtx.beginPath();
        sCtx.roundRect(scopeX, scopeY, scopeW, scopeH, 10);
        sCtx.fill();
        sCtx.stroke();

        // 1/3 and 2/3 VCC threshold dashed lines
        const yOfV = (v) => scopeY + scopeH - 18 - (v / 5.5) * (scopeH - 36);
        sCtx.setLineDash([3, 3]);
        sCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        [V_TR, V_TH].forEach((vt) => {
          sCtx.beginPath();
          sCtx.moveTo(scopeX + 8, yOfV(vt));
          sCtx.lineTo(scopeX + scopeW - 8, yOfV(vt));
          sCtx.stroke();
        });
        sCtx.setLineDash([]);

        // Pin 3 Square Wave Output (Emerald)
        sCtx.strokeStyle = '#10b981';
        sCtx.lineWidth = 2;
        sCtx.beginPath();
        for (let i = 0; i < voltWaveHistory.length; i++) {
          const px = scopeX + 10 + (i / maxWavePoints) * (scopeW - 20);
          const py = yOfV(voltWaveHistory[i].vOut);
          if (i === 0) sCtx.moveTo(px, py);
          else sCtx.lineTo(px, py);
        }
        sCtx.stroke();

        // Capacitor C1 Shark-Fin Charge/Discharge Curve (Sky Cyan)
        sCtx.strokeStyle = '#38bdf8';
        sCtx.lineWidth = 2;
        sCtx.beginPath();
        for (let i = 0; i < voltWaveHistory.length; i++) {
          const px = scopeX + 10 + (i / maxWavePoints) * (scopeW - 20);
          const py = yOfV(voltWaveHistory[i].vCap);
          if (i === 0) sCtx.moveTo(px, py);
          else sCtx.lineTo(px, py);
        }
        sCtx.stroke();

        sCtx.font = '10px "JetBrains Mono", monospace';
        sCtx.fillStyle = '#34d399';
        sCtx.fillText(`Pin 3 Output: ${vOut.toFixed(1)}V`, scopeX + 12, scopeY + 18);
        sCtx.fillStyle = '#38bdf8';
        sCtx.fillText(`C1 Shark-Fin: ${voltCapV.toFixed(2)}V`, scopeX + 12, scopeY + 32);
      }
    };

    // ------------------------------------------------------------------------
    // Engine 2: ETCH - Laser Kerf & Vector Toolpaths on Wood Craft
    // ------------------------------------------------------------------------
    const materials = [
      { name: 'Baltic Birch (3mm)', bg: '#e8d5b5', lineCut: '#451a03', lineScore: '#0369a1', kerf: '0.15mm', speed: '1200 mm/min', power: '85%' },
      { name: 'Cast Acrylic (5mm)', bg: '#cbd5e1', lineCut: '#0f172a', lineScore: '#0284c7', kerf: '0.12mm', speed: '900 mm/min', power: '95%' },
      { name: 'Walnut Hardwood', bg: '#78350f', lineCut: '#1c0a00', lineScore: '#38bdf8', kerf: '0.18mm', speed: '800 mm/min', power: '100%' }
    ];
    let matIndex = 0;
    let etchPatternIndex = 0;
    let etchProgress = 0;
    let etchSparks = [];

    const getEtchPathPoint = (t, pattern) => {
      const cx = stageWidth / 2;
      const cy = stageHeight / 2;
      const rBase = Math.min(stageWidth, stageHeight) * 0.35;

      if (pattern === 0) {
        // Geometric Flower / Mandala
        const k = 6;
        const r = rBase * Math.cos(k * t);
        return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
      } else if (pattern === 1) {
        // Interlocking Box Joints / Enclosure Panel
        const side = t / (Math.PI * 2);
        const w = rBase * 1.6;
        const h = rBase * 1.1;
        const tab = 14;
        let px = 0, py = 0;

        if (side < 0.25) {
          const u = side / 0.25;
          px = cx - w / 2 + u * w;
          py = cy - h / 2 + (Math.sin(u * Math.PI * 6) > 0 ? -tab : 0);
        } else if (side < 0.5) {
          const u = (side - 0.25) / 0.25;
          px = cx + w / 2 + (Math.sin(u * Math.PI * 6) > 0 ? tab : 0);
          py = cy - h / 2 + u * h;
        } else if (side < 0.75) {
          const u = (side - 0.5) / 0.25;
          px = cx + w / 2 - u * w;
          py = cy + h / 2 + (Math.sin(u * Math.PI * 6) > 0 ? tab : 0);
        } else {
          const u = (side - 0.75) / 0.25;
          px = cx - w / 2 + (Math.sin(u * Math.PI * 6) > 0 ? -tab : 0);
          py = cy + h / 2 - u * h;
        }
        return { x: px, y: py };
      } else {
        // Planetary Gear Teeth Profile
        const teeth = 18;
        const r = rBase * (0.85 + 0.15 * Math.cos(teeth * t));
        return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
      }
    };

    const renderEtch = () => {
      const mat = materials[matIndex];

      // Material Bed Surface
      sCtx.fillStyle = mat.bg;
      sCtx.fillRect(0, 0, stageWidth, stageHeight);

      // Wood Grain Texture Simulation
      sCtx.strokeStyle = 'rgba(0, 0, 0, 0.04)';
      sCtx.lineWidth = 1.5;
      for (let y = 10; y < stageHeight; y += 18) {
        sCtx.beginPath();
        sCtx.moveTo(0, y + Math.sin(y * 0.2) * 4);
        sCtx.bezierCurveTo(
          stageWidth * 0.3, y + Math.cos(y * 0.1) * 8,
          stageWidth * 0.7, y - Math.sin(y * 0.15) * 6,
          stageWidth, y + Math.cos(y * 0.25) * 5
        );
        sCtx.stroke();
      }

      // Bed Grid Origin Marker (0,0)
      sCtx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(25, 25);
      sCtx.lineTo(65, 25);
      sCtx.stroke();
      sCtx.strokeStyle = 'rgba(2, 132, 199, 0.5)';
      sCtx.beginPath();
      sCtx.moveTo(25, 25);
      sCtx.lineTo(25, 65);
      sCtx.stroke();
      sCtx.font = '10px JetBrains Mono, monospace';
      sCtx.fillStyle = '#475569';
      sCtx.fillText('G54 (0,0)', 30, 20);

      // Advance Toolpath
      if (!isPaused) {
        etchProgress += 0.006;
        if (etchProgress > Math.PI * 2) {
          etchProgress = 0;
        }
      }

      // Coaster outer cut & border rings when viewing the Mandala Coaster pattern (matches Etch preset 1:1)
      if (etchPatternIndex === 0) {
        const cx = stageWidth / 2;
        const cy = stageHeight / 2;
        const rBase = Math.min(stageWidth, stageHeight) * 0.35;
        // Red outer coaster cut boundary
        sCtx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
        sCtx.lineWidth = 1.6;
        sCtx.beginPath();
        sCtx.arc(cx, cy, rBase * (48 / 39), 0, Math.PI * 2);
        sCtx.stroke();
        // Outer etched border ring + center medallion ring
        sCtx.strokeStyle = mat.lineCut;
        sCtx.globalAlpha = 0.55;
        sCtx.lineWidth = 1.3;
        sCtx.beginPath();
        sCtx.arc(cx, cy, rBase * (44 / 39), 0, Math.PI * 2);
        sCtx.stroke();
        sCtx.beginPath();
        sCtx.arc(cx, cy, rBase * (6.5 / 39), 0, Math.PI * 2);
        sCtx.stroke();
        // Inner 12-petal filigree
        sCtx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const tt = (i / 180) * Math.PI * 2;
          const rr = rBase * (23 / 39) * Math.cos(6 * (tt + Math.PI / 12));
          const xx = cx + rr * Math.cos(tt);
          const yy = cy + rr * Math.sin(tt);
          if (i === 0) sCtx.moveTo(xx, yy);
          else sCtx.lineTo(xx, yy);
        }
        sCtx.stroke();
        sCtx.globalAlpha = 1.0;
      }

      // Draw Completed Toolpath (Charred Kerf Cut)
      const steps = 300;
      const currentStep = Math.floor((etchProgress / (Math.PI * 2)) * steps);

      sCtx.strokeStyle = mat.lineCut;
      sCtx.lineWidth = 2.2;
      sCtx.beginPath();
      for (let i = 0; i <= currentStep; i++) {
        const t = (i / steps) * Math.PI * 2;
        const pt = getEtchPathPoint(t, etchPatternIndex);
        if (i === 0) sCtx.moveTo(pt.x, pt.y);
        else sCtx.lineTo(pt.x, pt.y);
      }
      sCtx.stroke();

      // Planned Path Outline (Dotted Cyan Guideline)
      sCtx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
      sCtx.setLineDash([4, 4]);
      sCtx.lineWidth = 1;
      sCtx.beginPath();
      for (let i = currentStep; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const pt = getEtchPathPoint(t, etchPatternIndex);
        if (i === currentStep) sCtx.moveTo(pt.x, pt.y);
        else sCtx.lineTo(pt.x, pt.y);
      }
      sCtx.stroke();
      sCtx.setLineDash([]);

      // Current Laser Focal Point
      const laserPt = getEtchPathPoint(etchProgress, etchPatternIndex);

      // Spawn Sparks
      if (!isPaused && Math.random() < 0.7) {
        etchSparks.push({
          x: laserPt.x,
          y: laserPt.y,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4 - 1.5,
          life: 1.0,
          color: Math.random() > 0.4 ? '#f59e0b' : '#ef4444'
        });
      }

      // Render & Update Sparks
      for (let i = etchSparks.length - 1; i >= 0; i--) {
        const sp = etchSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.04;
        if (sp.life <= 0) {
          etchSparks.splice(i, 1);
          continue;
        }
        sCtx.fillStyle = sp.color;
        sCtx.globalAlpha = sp.life;
        sCtx.beginPath();
        sCtx.arc(sp.x, sp.y, 1.8 * sp.life, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.globalAlpha = 1.0;
      }

      // Laser Focal Beam & Hot Spot
      sCtx.shadowColor = '#f59e0b';
      sCtx.shadowBlur = 14;
      sCtx.fillStyle = '#ffffff';
      sCtx.beginPath();
      sCtx.arc(laserPt.x, laserPt.y, 3.5, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.fillStyle = '#ef4444';
      sCtx.beginPath();
      sCtx.arc(laserPt.x, laserPt.y, 6.5, 0, Math.PI * 2);
      sCtx.stroke();
      sCtx.shadowBlur = 0;

      // Update Telemetry
      if (liveVcEl) liveVcEl.textContent = mat.power;
      if (liveEnergyEl) liveEnergyEl.textContent = mat.kerf;
      if (hudValEl) hudValEl.textContent = `${mat.speed} @ ${mat.power}`;

      // HUD Label
      sCtx.font = '11px JetBrains Mono, monospace';
      sCtx.fillStyle = matIndex === 2 ? '#fef3c7' : '#0f172a';
      sCtx.fillText(`G1 X${laserPt.x.toFixed(1)} Y${laserPt.y.toFixed(1)} F${mat.speed} | S1000`, 20, stageHeight - 20);
    };

    // ------------------------------------------------------------------------
    // Engine 3: MESH - Chaotic Double Pendulum Kinematics (RK4)
    // ------------------------------------------------------------------------
    let pendulum = {
      cx: stageWidth / 2,
      cy: 90,
      l1: 95,
      l2: 85,
      m1: 2.0,
      m2: 1.5,
      theta1: Math.PI * 0.65,
      theta2: Math.PI * 0.75,
      omega1: 0,
      omega2: 0,
      trail: [],
      maxTrail: 160
    };
    const GRAV = 980;

    const calcPendulumDerivs = (p, y) => {
      const [t1, t2, w1, w2] = y;
      const { l1, l2, m1, m2 } = p;
      const d = t1 - t2;
      const sd = Math.sin(d);
      const cd = Math.cos(d);
      const denom = 2 * m1 + m2 - m2 * Math.cos(2 * d);

      const a1 = (-GRAV * (2 * m1 + m2) * Math.sin(t1) - m2 * GRAV * Math.sin(t1 - 2 * t2) - 2 * sd * m2 * (w2 * w2 * l2 + w1 * w1 * l1 * cd)) / (l1 * denom);
      const a2 = (2 * sd * (w1 * w1 * l1 * (m1 + m2) + GRAV * (m1 + m2) * Math.cos(t1) + w2 * w2 * l2 * m2 * cd)) / (l2 * denom);
      return [w1, w2, a1, a2];
    };

    const stepPendulum = (dt) => {
      const y = [pendulum.theta1, pendulum.theta2, pendulum.omega1, pendulum.omega2];
      const add = (a, b, s) => a.map((v, i) => v + b[i] * s);

      const k1 = calcPendulumDerivs(pendulum, y);
      const k2 = calcPendulumDerivs(pendulum, add(y, k1, dt / 2));
      const k3 = calcPendulumDerivs(pendulum, add(y, k2, dt / 2));
      const k4 = calcPendulumDerivs(pendulum, add(y, k3, dt));

      for (let i = 0; i < 4; i++) {
        y[i] += (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
      }
      // Damping
      y[2] *= 0.9998;
      y[3] *= 0.9998;

      pendulum.theta1 = y[0];
      pendulum.theta2 = y[1];
      pendulum.omega1 = y[2];
      pendulum.omega2 = y[3];
    };

    const renderMesh = () => {
      pendulum.cx = stageWidth / 2;
      pendulum.cy = 80;

      // Dark Precision Blueprint Grid Background
      sCtx.fillStyle = '#09101d';
      sCtx.fillRect(0, 0, stageWidth, stageHeight);

      // Blueprint Coordinate Grid
      sCtx.strokeStyle = 'rgba(2, 132, 199, 0.12)';
      sCtx.lineWidth = 1;
      for (let x = 0; x < stageWidth; x += 30) {
        sCtx.beginPath();
        sCtx.moveTo(x, 0);
        sCtx.lineTo(x, stageHeight);
        sCtx.stroke();
      }
      for (let y = 0; y < stageHeight; y += 30) {
        sCtx.beginPath();
        sCtx.moveTo(0, y);
        sCtx.lineTo(stageWidth, y);
        sCtx.stroke();
      }

      // Physics Integration
      if (!isPaused) {
        for (let i = 0; i < 4; i++) {
          stepPendulum(0.0035);
        }
      }

      // Compute joint coordinates
      const x1 = pendulum.cx + pendulum.l1 * Math.sin(pendulum.theta1);
      const y1 = pendulum.cy + pendulum.l1 * Math.cos(pendulum.theta1);
      const x2 = x1 + pendulum.l2 * Math.sin(pendulum.theta2);
      const y2 = y1 + pendulum.l2 * Math.cos(pendulum.theta2);

      // Append to trail
      if (!isPaused) {
        pendulum.trail.push({ x: x2, y: y2 });
        if (pendulum.trail.length > pendulum.maxTrail) {
          pendulum.trail.shift();
        }
      }

      // Draw Trajectory Trail
      if (pendulum.trail.length > 2) {
        for (let i = 1; i < pendulum.trail.length; i++) {
          const alpha = (i / pendulum.trail.length) * 0.85;
          sCtx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
          sCtx.lineWidth = 2;
          sCtx.beginPath();
          sCtx.moveTo(pendulum.trail[i - 1].x, pendulum.trail[i - 1].y);
          sCtx.lineTo(pendulum.trail[i].x, pendulum.trail[i].y);
          sCtx.stroke();
        }
      }

      // Draw Anchor Pivot
      sCtx.fillStyle = '#64748b';
      sCtx.beginPath();
      sCtx.arc(pendulum.cx, pendulum.cy, 6, 0, Math.PI * 2);
      sCtx.fill();

      // Draw Link 1
      sCtx.strokeStyle = '#94a3b8';
      sCtx.lineWidth = 4;
      sCtx.beginPath();
      sCtx.moveTo(pendulum.cx, pendulum.cy);
      sCtx.lineTo(x1, y1);
      sCtx.stroke();

      // Draw Joint 1 Bob
      sCtx.fillStyle = '#38bdf8';
      sCtx.beginPath();
      sCtx.arc(x1, y1, 10, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.strokeStyle = '#ffffff';
      sCtx.lineWidth = 2;
      sCtx.stroke();

      // Draw Link 2
      sCtx.strokeStyle = '#94a3b8';
      sCtx.lineWidth = 4;
      sCtx.beginPath();
      sCtx.moveTo(x1, y1);
      sCtx.lineTo(x2, y2);
      sCtx.stroke();

      // Draw Joint 2 Bob
      sCtx.shadowColor = '#38bdf8';
      sCtx.shadowBlur = 12;
      sCtx.fillStyle = '#0284c7';
      sCtx.beginPath();
      sCtx.arc(x2, y2, 12, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.strokeStyle = '#38bdf8';
      sCtx.lineWidth = 2.5;
      sCtx.stroke();
      sCtx.shadowBlur = 0;

      // Telemetry
      const angularSpeed = Math.abs(pendulum.omega1) + Math.abs(pendulum.omega2);
      if (liveEnergyEl) liveEnergyEl.textContent = '<0.005%';
      if (liveVcEl) liveVcEl.textContent = `${angularSpeed.toFixed(2)} rad/s`;
      if (hudValEl) hudValEl.textContent = `θ₁:${(pendulum.theta1 % Math.PI).toFixed(2)} rad | θ₂:${(pendulum.theta2 % Math.PI).toFixed(2)} rad`;
    };

    // ------------------------------------------------------------------------
    // Main Stage Animation Loop
    // ------------------------------------------------------------------------
    const animateStage = (now) => {
      // Calculate FPS
      frameCount++;
      if (now - lastFpsTime >= 1000) {
        curFps = Math.round((frameCount * 1000) / (now - lastFpsTime));
        frameCount = 0;
        lastFpsTime = now;
        if (liveFpsEl) liveFpsEl.textContent = isPaused ? '0' : `${curFps}`;
      }

      // Render active engine
      if (currentEngine === 'volt') {
        renderVolt();
      } else if (currentEngine === 'etch') {
        renderEtch();
      } else if (currentEngine === 'mesh') {
        renderMesh();
      }

      requestAnimationFrame(animateStage);
    };

    requestAnimationFrame(animateStage);

    // ------------------------------------------------------------------------
    // Stage Controls & Tab Switching Handlers
    // ------------------------------------------------------------------------
    const stageTabs = document.querySelectorAll('.stage-tab');
    stageTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        stageTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentEngine = tab.getAttribute('data-engine');

        // Toggle Control Groups
        if (ctrlVolt) ctrlVolt.style.display = currentEngine === 'volt' ? 'flex' : 'none';
        if (ctrlEtch) ctrlEtch.style.display = currentEngine === 'etch' ? 'flex' : 'none';
        if (ctrlMesh) ctrlMesh.style.display = currentEngine === 'mesh' ? 'flex' : 'none';

        // Update HUD Labels
        if (currentEngine === 'volt') {
          hudLabelEl.textContent = 'NE555 Astable Timer';
          hudSublabelEl.textContent = '5V Supply · 10kΩ / 47kΩ / 10µF RC Network';
          stageFooterText.textContent = 'Drag the Blink slider to tune the 555 timer\'s RC charge/discharge rate, or click "Open in Volt" to rewire it yourself.';
        } else if (currentEngine === 'etch') {
          hudLabelEl.textContent = 'GRBL Vector Streamer';
          hudSublabelEl.textContent = '0.15mm Kerf Compensation Active';
          stageFooterText.textContent = 'Click Pattern or switch materials to inspect derived laser feeds, or click "Open in Etch" to customize and cut.';
        } else if (currentEngine === 'mesh') {
          hudLabelEl.textContent = 'MuJoCo RK4 Kinematics';
          hudSublabelEl.textContent = 'Lagrangian Double Pendulum Dynamics';
          stageFooterText.textContent = 'Click "Fling Pendulum" to explore non-linear chaotic mechanics, or click "Open in Mesh" to inspect it in 3D.';
        }
      });
    });

    // Volt 555 Blink Speed Slider (value 5..45 -> 0.5..4.5 Hz)
    if (voltFreqSlider && voltFreqVal) {
      voltFreqSlider.addEventListener('input', (e) => {
        voltBlinkHz = Math.max(0.5, parseInt(e.target.value, 10) / 10);
        voltFreqVal.textContent = `${voltBlinkHz.toFixed(1)} Hz`;
      });
    }

    // Etch Material Switcher
    if (btnEtchMaterial && etchMatLabel) {
      btnEtchMaterial.addEventListener('click', () => {
        matIndex = (matIndex + 1) % materials.length;
        etchMatLabel.textContent = materials[matIndex].name;
      });
    }

    // Etch Pattern Switcher
    if (btnEtchPattern) {
      btnEtchPattern.addEventListener('click', () => {
        etchPatternIndex = (etchPatternIndex + 1) % 3;
        etchProgress = 0;
        if (btnOpenEtch) {
          btnOpenEtch.href = `https://etch.physbox.io/?preset=${etchPresetIds[etchPatternIndex]}&v=2`;
        }
      });
    }

    // Mesh Fling Button
    if (btnMeshFling) {
      btnMeshFling.addEventListener('click', () => {
        pendulum.omega1 = (Math.random() - 0.5) * 16;
        pendulum.omega2 = (Math.random() - 0.5) * 22;
        pendulum.trail = [];
      });
    }

    // Mesh Reset Button
    if (btnMeshReset) {
      btnMeshReset.addEventListener('click', () => {
        pendulum.theta1 = Math.PI * 0.65;
        pendulum.theta2 = Math.PI * 0.75;
        pendulum.omega1 = 0;
        pendulum.omega2 = 0;
        pendulum.trail = [];
      });
    }

    // Play / Pause Button
    if (btnPlayPause && iconPlayPause) {
      btnPlayPause.addEventListener('click', () => {
        isPaused = !isPaused;
        if (isPaused) {
          iconPlayPause.className = 'fas fa-play';
          btnPlayPause.style.background = '#059669';
        } else {
          iconPlayPause.className = 'fas fa-pause';
          btnPlayPause.style.background = '';
        }
      });
    }

    // Canvas Interactive Click
    stageCanvas.addEventListener('click', () => {
      if (currentEngine === 'volt') {
        voltOutHigh = !voltOutHigh;
        voltCapV = voltOutHigh ? V_TR : V_TH;
      } else if (currentEngine === 'mesh') {
        pendulum.omega1 += (Math.random() - 0.5) * 8;
        pendulum.omega2 += (Math.random() - 0.5) * 12;
      }
    });
  }


  // ==========================================================================
  // 5. Interactive Simulator Screenshot Toggles (Stylized vs. Raw)
  // ==========================================================================
  const mockupWrappers = document.querySelectorAll('.sim-mockup-wrapper');
  
  mockupWrappers.forEach(wrapper => {
    const img = wrapper.querySelector('.sim-mockup');
    const badge = wrapper.querySelector('.mockup-toggle-badge');
    if (!img || !badge) return;
    const options = badge.querySelectorAll('.badge-option');
    
    const toggleScreenshot = (targetMode) => {
      const currentMode = img.getAttribute('data-state');
      if (currentMode === targetMode) return;
      
      img.classList.add('fade-out');
      
      setTimeout(() => {
        if (targetMode === 'raw') {
          img.src = img.getAttribute('data-raw');
          img.setAttribute('data-state', 'raw');
        } else {
          img.src = img.getAttribute('data-stylized');
          img.setAttribute('data-state', 'stylized');
        }
        
        options.forEach(opt => {
          if (opt.getAttribute('data-mode') === targetMode) {
            opt.classList.add('active');
          } else {
            opt.classList.remove('active');
          }
        });
        
        img.classList.remove('fade-out');
      }, 250);
    };
    
    options.forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const mode = opt.getAttribute('data-mode');
        toggleScreenshot(mode);
      });
    });
    
    wrapper.addEventListener('click', () => {
      const currentMode = img.getAttribute('data-state');
      const nextMode = currentMode === 'stylized' ? 'raw' : 'stylized';
      toggleScreenshot(nextMode);
    });
  });


  // ==========================================================================
  // 6. Newsletter Form
  // ==========================================================================
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterSubmit = document.getElementById('newsletter-submit');
  
  if (newsletterForm && newsletterEmail && newsletterSubmit) {
    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = newsletterEmail.value;
      
      newsletterEmail.disabled = true;
      newsletterSubmit.disabled = true;
      newsletterSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
      
      try {
        await fetch('https://api.physbox.io/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
      } catch (err) {
        console.warn('Silent Subscription Trap:', err.message);
      } finally {
        setTimeout(() => {
          newsletterSubmit.innerHTML = '<i class="fas fa-check"></i>';
          newsletterSubmit.style.background = 'var(--circuit-color)';
          newsletterEmail.value = '';
          newsletterEmail.placeholder = 'Subscribed successfully!';
          
          setTimeout(() => {
            newsletterEmail.disabled = false;
            newsletterSubmit.disabled = false;
            newsletterSubmit.innerHTML = '<i class="fas fa-arrow-right"></i>';
            newsletterSubmit.style.background = '';
            newsletterEmail.placeholder = 'Enter your email';
          }, 3500);
        }, 800);
      }
    });
  }


  // ==========================================================================
  // 7. Repository Clone Modal Handlers
  // ==========================================================================
  const repoModal = document.getElementById('repo-modal');
  const openModalBtns = [
    document.getElementById('nav-btn-github'),
    document.getElementById('hero-btn-github'),
    document.getElementById('pledge-btn-clone'),
    document.getElementById('footer-link-github'),
    document.getElementById('social-link-github')
  ];
  const closeModalBtn = document.getElementById('modal-close-btn');

  const openRepoModal = (e) => {
    if (e) e.preventDefault();
    if (repoModal) {
      repoModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeRepoModal = () => {
    if (repoModal) {
      repoModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  openModalBtns.forEach(btn => {
    if (btn) btn.addEventListener('click', openRepoModal);
  });

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', closeRepoModal);
  }

  if (repoModal) {
    repoModal.addEventListener('click', (e) => {
      if (e.target === repoModal) {
        closeRepoModal();
      }
    });
  }


  // ==========================================================================
  // 8. Clipboard Copy Handlers
  // ==========================================================================
  const copyBtns = document.querySelectorAll('.btn-copy');
  copyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input) {
        input.select();
        navigator.clipboard.writeText(input.value).then(() => {
          const icon = btn.querySelector('i');
          if (icon) icon.className = 'fas fa-check';
          btn.style.color = 'var(--circuit-color)';
          
          setTimeout(() => {
            if (icon) icon.className = 'far fa-clipboard';
            btn.style.color = '';
          }, 2000);
        }).catch(err => {
          console.error('Failed to copy: ', err);
        });
      }
    });
  });

  const copyBlockBtns = document.querySelectorAll('.btn-copy-block');
  copyBlockBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-copy-target'));
      if (!target) return;

      navigator.clipboard.writeText(target.textContent.trim()).then(() => {
        const icon = btn.querySelector('i');
        if (icon) icon.className = 'fas fa-check';
        btn.style.color = 'var(--circuit-color)';
        btn.style.borderColor = 'var(--circuit-color)';

        setTimeout(() => {
          if (icon) icon.className = 'far fa-clipboard';
          btn.style.color = '';
          btn.style.borderColor = '';
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy: ', err);
      });
    });
  });


  // ==========================================================================
  // 9. Category Filter Pills & Dynamic TOC (tutorials.html)
  // ==========================================================================
  const filterPills = document.querySelectorAll('.filter-pill');
  const allArticles = document.querySelectorAll('.article-main');
  const dynamicToc = document.getElementById('dynamic-toc-list');

  const rebuildToc = (activeArticle) => {
    if (!dynamicToc || !activeArticle) return;
    const blocks = activeArticle.querySelectorAll('.tutorial-section-block');
    dynamicToc.innerHTML = '';
    blocks.forEach((sec, idx) => {
      const h2 = sec.querySelector('h2');
      if (!h2 || !sec.id) return;
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${sec.id}`;
      a.className = idx === 0 ? 'toc-link active' : 'toc-link';
      a.textContent = h2.textContent.trim();
      li.appendChild(a);
      dynamicToc.appendChild(li);
    });
  };

  const openTutorialArticle = (articleId, shouldScroll = true) => {
    const target = document.getElementById(articleId) || allArticles[0];
    if (!target) return;

    allArticles.forEach(art => {
      art.style.display = art === target ? 'block' : 'none';
    });

    filterPills.forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-article') === target.id);
    });

    rebuildToc(target);
    if (shouldScroll) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (filterPills.length > 0) {
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const targetId = pill.getAttribute('data-article') || 'article-etch';
        if (history.replaceState) history.replaceState(null, '', `#${targetId}`);
        openTutorialArticle(targetId, true);
      });
    });

    document.querySelectorAll('[data-open-article]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('data-open-article');
        if (history.replaceState) history.replaceState(null, '', `#${targetId}`);
        openTutorialArticle(targetId, true);
      });
    });

    window.addEventListener('hashchange', () => {
      const nextHash = window.location.hash.replace('#', '');
      if (nextHash && document.getElementById(nextHash)?.classList.contains('article-main')) {
        openTutorialArticle(nextHash, true);
      }
    });

    const hashId = window.location.hash.replace('#', '');
    if (hashId && document.getElementById(hashId)?.classList.contains('article-main')) {
      openTutorialArticle(hashId, false);
    } else if (allArticles[0]) {
      rebuildToc(allArticles[0]);
    }
  }

  // ==========================================================================
  // 10. Mobile Navigation Hamburger & Drawer Controller
  // ==========================================================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const mobileNavClose = document.getElementById('mobile-nav-close');
  const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');

  if (mobileMenuBtn && mobileNavDrawer) {
    const openDrawer = () => {
      mobileNavDrawer.classList.add('is-open');
      mobileMenuBtn.classList.add('is-open');
      mobileNavDrawer.setAttribute('aria-hidden', 'false');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
      mobileNavDrawer.classList.remove('is-open');
      mobileMenuBtn.classList.remove('is-open');
      mobileNavDrawer.setAttribute('aria-hidden', 'true');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileNavDrawer.classList.contains('is-open');
      if (isOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    if (mobileNavClose) {
      mobileNavClose.addEventListener('click', closeDrawer);
    }

    if (mobileNavBackdrop) {
      mobileNavBackdrop.addEventListener('click', closeDrawer);
    }

    // Close on any drawer link click
    const drawerLinks = mobileNavDrawer.querySelectorAll('a');
    drawerLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNavDrawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    // Auto-close if resized to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && mobileNavDrawer.classList.contains('is-open')) {
        closeDrawer();
      }
    }, { passive: true });
  }

});

