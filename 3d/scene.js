/* HANKKEUT · 2027 — 3D Retro Camera Showcase (three.js scene)
   Procedural retro film camera + wildflowers with spring physics growing from the lens.
   Everything is generated in code (canvas textures, lathe/extrude geometry) — no external assets. */

import * as THREE from './vendor/three.module.min.js';

export function startScene(options) {
  const opts = options || {};
  const canvas = opts.canvas;
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('WebGL context unavailable');
  } catch (err) {
    if (opts.onError) opts.onError(err);
    return null;
  }

  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 90);
  cam.position.set(0, 0, 10);
  cam.lookAt(0, 0, 0);

  /* ------------------------------------------------------------------ *
   *  Procedural environment & helpers
   * ------------------------------------------------------------------ */
  const maxAniso = renderer.capabilities.getMaxAnisotropy ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 1;

  function makeTex(w, h, draw, o) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    if (!o || !o.linear) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    if (o && o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    return t;
  }

  function drawSpaced(g, text, cx, y, spacing) {
    const chars = Array.from(text);
    const widths = [];
    let total = 0;
    for (let i = 0; i < chars.length; i++) {
      const w = g.measureText(chars[i]).width;
      widths.push(w);
      total += w + spacing;
    }
    total -= spacing;
    let x = cx - total / 2;
    for (let i = 0; i < chars.length; i++) {
      g.fillText(chars[i], x, y);
      x += widths[i] + spacing;
    }
  }

  /* Environment map (sky + sun + clouds) for chrome & glass reflections */
  (function buildEnv() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#8fc0ff');
    grad.addColorStop(0.4, '#4b8be6');
    grad.addColorStop(0.5, '#fff2dc');
    grad.addColorStop(0.58, '#6b9ce2');
    grad.addColorStop(1, '#2b58ae');
    g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
    const sun = g.createRadialGradient(332, 48, 0, 332, 48, 100);
    sun.addColorStop(0, 'rgba(255,255,255,1)');
    sun.addColorStop(0.22, 'rgba(255,248,230,.92)');
    sun.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sun; g.fillRect(0, 0, 512, 256);
    g.globalAlpha = 0.4; g.fillStyle = '#ffffff';
    const puffs = [[70, 178, 42], [128, 190, 56], [396, 170, 64], [452, 186, 44], [230, 200, 48], [300, 196, 36]];
    for (let i = 0; i < puffs.length; i++) {
      g.beginPath(); g.arc(puffs[i][0], puffs[i][1], puffs[i][2], 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const rt = pmrem.fromEquirectangular(tex);
    scene.environment = rt.texture;
    pmrem.dispose();
    tex.dispose();
  })();

  /* Lights */
  scene.add(new THREE.HemisphereLight(0xdcebff, 0x5472b8, 0.72));
  const keyLight = new THREE.DirectionalLight(0xfff0d6, 1.85);
  keyLight.position.set(4.5, 6.5, 7.5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x9fc8ff, 0.85);
  rimLight.position.set(-6, 2, 5);
  scene.add(rimLight);
  const flashLight = new THREE.PointLight(0xfff6e4, 0, 14, 1.5);
  flashLight.position.set(-0.5, 0.3, 3.0);
  scene.add(flashLight);

  /* ------------------------------------------------------------------ *
   *  Canvas textures
   * ------------------------------------------------------------------ */
  const leatherMap = makeTex(256, 256, function (g, w, h) {
    g.fillStyle = '#7c2a25'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2800; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const a = 0.05 + Math.random() * 0.13;
      g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,' + a + ')' : 'rgba(255,190,160,' + (a * 0.7) + ')';
      g.beginPath(); g.arc(x, y, 0.6 + Math.random() * 1.5, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,.07)'; g.lineWidth = 1;
    for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, { repeat: [2, 2] });

  const leatherBump = makeTex(256, 256, function (g, w, h) {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      const v = Math.random() < 0.5 ? 40 : 220;
      g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.35)';
      g.beginPath(); g.arc(x, y, 0.7 + Math.random() * 1.6, 0, Math.PI * 2); g.fill();
    }
  }, { linear: true, repeat: [2, 2] });

  const strapTex = makeTex(64, 8, function (g, w, h) {
    g.fillStyle = '#902b24'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f8ead2';
    g.fillRect(0, 0, w * 0.17, h);
    g.fillRect(w * 0.29, 0, w * 0.06, h);
    g.fillStyle = 'rgba(0,0,0,.2)';
    g.fillRect(0, 0, w, 1); g.fillRect(0, h - 1, w, 1);
  }, { repeat: [30, 1] });

  /* Brand label: 한끗 character icon + HANKKEUT wordmark.
     The wordmark draws immediately; the 한끗 icon is painted in as soon as it loads. */
  const brandCanvas = document.createElement('canvas');
  brandCanvas.width = 512; brandCanvas.height = 160;
  const brandCtx = brandCanvas.getContext('2d');
  let brandIcon = null;
  function drawBrandLabel() {
    const w = 512, h = 160;
    brandCtx.clearRect(0, 0, w, h);
    brandCtx.textBaseline = 'middle';
    brandCtx.fillStyle = '#fff3dc';
    const text = Array.from('HANKKEUT');
    const spacing = brandIcon ? 4 : 6;
    let fontSize = brandIcon ? 62 : 84;
    const font = function () { return '800 ' + fontSize + 'px "Arial Black", "Helvetica Neue", Arial, sans-serif'; };
    brandCtx.font = font();
    const measure = function () {
      let tw = 0;
      for (let i = 0; i < text.length; i++) tw += brandCtx.measureText(text[i]).width + spacing;
      return tw - spacing;
    };
    let tw = measure();
    const iconSize = brandIcon ? 112 : 0;
    const gap = brandIcon ? 12 : 0;
    while (brandIcon && (iconSize + gap + tw) > w - 12 && fontSize > 40) {
      fontSize -= 2;
      brandCtx.font = font();
      tw = measure();
    }
    let x = (w - (iconSize + gap + tw)) / 2;
    if (brandIcon) {
      brandCtx.drawImage(brandIcon, x, (h - iconSize) / 2, iconSize, iconSize);
      x += iconSize + gap;
    }
    for (let i = 0; i < text.length; i++) {
      brandCtx.fillText(text[i], x, 80);
      x += brandCtx.measureText(text[i]).width + spacing;
    }
  }
  drawBrandLabel();
  const brandTex = new THREE.CanvasTexture(brandCanvas);
  brandTex.colorSpace = THREE.SRGBColorSpace;
  brandTex.anisotropy = maxAniso;
  (function loadBrandIcon() {
    const img = new Image();
    img.decoding = 'async';
    img.onload = function () {
      brandIcon = img;
      drawBrandLabel();
      brandTex.needsUpdate = true;
    };
    img.src = new URL('./assets/hankkeut-badge.png', import.meta.url).href;
  })();

  const lensTex = makeTex(512, 512, function (g, w, h) {
    const r = w / 2;
    const gr = g.createRadialGradient(r, r, r * 0.04, r, r, r);
    gr.addColorStop(0, '#0d2b52');
    gr.addColorStop(0.34, '#14508c');
    gr.addColorStop(0.6, '#1f74b8');
    gr.addColorStop(0.84, '#0c2444');
    gr.addColorStop(1, '#050d1e');
    g.fillStyle = gr;
    g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill();

    g.save();
    g.translate(r, r);
    g.rotate(0.3);
    for (let i = 0; i < 12; i++) {
      g.rotate(Math.PI * 2 / 12);
      g.strokeStyle = 'rgba(120,190,255,.16)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(r * 0.3, 0);
      g.quadraticCurveTo(r * 0.6, r * 0.1, r * 0.86, r * 0.26);
      g.stroke();
    }
    g.beginPath(); g.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    g.fillStyle = '#04101f'; g.fill();
    g.strokeStyle = 'rgba(150,205,255,.35)'; g.lineWidth = 4; g.stroke();
    g.restore();

    g.save();
    g.beginPath(); g.arc(r, r, r * 0.97, 0, Math.PI * 2); g.clip();
    const hl = g.createRadialGradient(r * 1.32, r * 0.42, 2, r * 1.32, r * 0.42, r * 0.66);
    hl.addColorStop(0, 'rgba(255,255,255,.95)');
    hl.addColorStop(0.3, 'rgba(190,228,255,.55)');
    hl.addColorStop(1, 'rgba(160,210,255,0)');
    g.fillStyle = hl; g.fillRect(0, 0, w, h);
    const tb = g.createLinearGradient(0, r * 0.9, 0, h);
    tb.addColorStop(0, 'rgba(90,200,190,0)');
    tb.addColorStop(1, 'rgba(120,235,210,.5)');
    g.fillStyle = tb; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 10;
    g.beginPath(); g.arc(r, r, r * 0.78, Math.PI * 1.12, Math.PI * 1.55); g.stroke();
    g.restore();
  });

  const petalSpriteTex = makeTex(64, 64, function (g, w, h) {
    g.clearRect(0, 0, w, h);
    g.translate(w / 2, h / 2);
    g.rotate(-0.5);
    g.beginPath();
    g.moveTo(0, -26);
    g.bezierCurveTo(20, -14, 18, 16, 0, 26);
    g.bezierCurveTo(-18, 16, -20, -14, 0, -26);
    g.closePath();
    const gr = g.createLinearGradient(0, -26, 0, 26);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(1, '#ffe1ea');
    g.fillStyle = gr; g.fill();
  });

  /* ------------------------------------------------------------------ *
   *  Materials
   * ------------------------------------------------------------------ */
  const matBody = new THREE.MeshPhysicalMaterial({ color: 0xa8271c, roughness: 0.46, metalness: 0.04, clearcoat: 0.45, clearcoatRoughness: 0.35, envMapIntensity: 0.7, emissive: 0x260603, emissiveIntensity: 0.5 });
  const matBodyDeep = new THREE.MeshPhysicalMaterial({ color: 0x86231c, roughness: 0.52, metalness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.6 });
  const matCream = new THREE.MeshPhysicalMaterial({ color: 0xefd3a3, roughness: 0.46, metalness: 0.02, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.6, emissive: 0x3a2f1c, emissiveIntensity: 0.35 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0xf1f3f6, metalness: 1.0, roughness: 0.16, envMapIntensity: 1.35 });
  const matChromeWarm = new THREE.MeshStandardMaterial({ color: 0xffe3b8, metalness: 0.95, roughness: 0.22, envMapIntensity: 1.2 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x241c22, roughness: 0.55, metalness: 0.35, envMapIntensity: 0.7 });
  const matGlass = new THREE.MeshPhysicalMaterial({ color: 0x0a1f3d, roughness: 0.04, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.9 });
  const matLens = new THREE.MeshPhysicalMaterial({ map: lensTex, roughness: 0.07, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.25 });
  const matLeather = new THREE.MeshStandardMaterial({ map: leatherMap, bumpMap: leatherBump, bumpScale: 0.02, roughness: 0.86, metalness: 0.0, envMapIntensity: 0.5 });
  const matStrap = new THREE.MeshStandardMaterial({ map: strapTex, roughness: 0.82, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const matLeaf = new THREE.MeshPhysicalMaterial({ color: 0x55963f, roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color(0xbfe89a), emissive: new THREE.Color(0x1e4516), emissiveIntensity: 0.35, side: THREE.DoubleSide, toneMapped: false });
  const matStem = new THREE.MeshStandardMaterial({ color: 0x4f8a3a, roughness: 0.72, metalness: 0.0 });
  const matFlashWin = new THREE.MeshPhysicalMaterial({ color: 0xfff6e2, roughness: 0.25, metalness: 0.1, clearcoat: 1, emissive: 0xffe9c2, emissiveIntensity: 0.28 });

  /* ------------------------------------------------------------------ *
   *  Geometry helpers
   * ------------------------------------------------------------------ */
  function roundedShape(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    const rr = Math.max(0.001, Math.min(r, w / 2, h / 2));
    s.moveTo(x + rr, y);
    s.lineTo(x + w - rr, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rr);
    s.lineTo(x + w, y + h - rr);
    s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    s.lineTo(x + rr, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - rr);
    s.lineTo(x, y + rr);
    s.quadraticCurveTo(x, y, x + rr, y);
    return s;
  }

  function roundedBox(W, H, D, radius, bevel, material) {
    const b = Math.min(bevel, D / 2 - 0.002);
    const geo = new THREE.ExtrudeGeometry(roundedShape(W - b * 2, H - b * 2, Math.max(0.01, radius - b)), {
      depth: Math.max(0.002, D - b * 2),
      bevelEnabled: b > 0.001, bevelThickness: b, bevelSize: b, bevelSegments: 4,
      curveSegments: 10, steps: 1
    });
    geo.center();
    return new THREE.Mesh(geo, material);
  }

  function cylinderZ(rTop, rBot, h, material, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg || 48), material);
    m.rotation.x = Math.PI / 2;
    return m;
  }

  /* ------------------------------------------------------------------ *
   *  Retro film camera (procedural)
   * ------------------------------------------------------------------ */
  const rig = new THREE.Group();
  scene.add(rig);

  const BASE_CAM_ROT = { x: 0.07, y: -0.30, z: -0.045 };
  const camGroup = new THREE.Group();
  camGroup.rotation.set(BASE_CAM_ROT.x, BASE_CAM_ROT.y, BASE_CAM_ROT.z);
  rig.add(camGroup);
  const camModel = new THREE.Group();
  camGroup.add(camModel);

  // Main body (coral red) + darker bottom trim + cream top plate
  camModel.add(roundedBox(2.72, 1.6, 0.92, 0.26, 0.07, matBody));
  const trim = roundedBox(2.72, 0.17, 0.94, 0.085, 0.03, matBodyDeep);
  trim.position.set(0, -0.71, 0);
  camModel.add(trim);

  const topPlate = roundedBox(2.78, 0.52, 0.96, 0.2, 0.08, matCream);
  topPlate.position.set(0, 0.98, 0);
  camModel.add(topPlate);

  // Cream pinstripe across the body
  const pinstripe = roundedBox(2.6, 0.055, 0.95, 0.024, 0.012, matCream);
  pinstripe.position.set(0, 0.6, 0);
  camModel.add(pinstripe);

  // Viewfinder (cream housing + chrome rim + dark glass)
  const vfHousing = roundedBox(0.64, 0.4, 0.1, 0.1, 0.025, matCream);
  vfHousing.position.set(-0.84, 0.99, 0.5);
  camModel.add(vfHousing);
  const vfRim = roundedBox(0.53, 0.3, 0.06, 0.07, 0.015, matChrome);
  vfRim.position.set(-0.84, 0.99, 0.532);
  camModel.add(vfRim);
  const vfGlass = roundedBox(0.45, 0.23, 0.05, 0.06, 0.012, matGlass);
  vfGlass.position.set(-0.84, 0.99, 0.548);
  camModel.add(vfGlass);
  const vfGlint = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }));
  vfGlint.position.set(-0.92, 1.05, 0.578);
  vfGlint.rotation.z = 0.45;
  camModel.add(vfGlint);

  // Flash window
  const flashWin = roundedBox(0.5, 0.26, 0.06, 0.06, 0.02, matFlashWin);
  flashWin.position.set(0.16, 1.0, 0.505);
  camModel.add(flashWin);

  // Tiny red indicator LED
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff4030, toneMapped: false }));
  led.position.set(0.55, 1.12, 0.492);
  camModel.add(led);

  // Brand label (한끗 icon + HANKKEUT) on the front
  const brandMat = new THREE.MeshBasicMaterial({ map: brandTex, transparent: true, toneMapped: false, depthWrite: false });
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.14375), brandMat);
  brand.position.set(0.55, 0.36, 0.466);
  camModel.add(brand);

  // Screws
  [[-1.16, -0.6], [0.7, -0.6]].forEach(function (p) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16), matChrome);
    s.rotation.x = Math.PI / 2;
    s.position.set(p[0], p[1], 0.465);
    camModel.add(s);
  });

  // Leather grip (right column)
  const grip = roundedBox(0.5, 1.36, 1.04, 0.11, 0.02, matLeather);
  grip.position.set(1.07, -0.05, 0);
  camModel.add(grip);

  // Lens assembly
  const LENS_POS = { x: -0.34, y: -0.06, z: 0.46 };
  const lens = new THREE.Group();
  lens.position.set(LENS_POS.x, LENS_POS.y, LENS_POS.z);
  camModel.add(lens);

  const l1 = cylinderZ(0.585, 0.62, 0.14, matCream, 56); l1.position.z = 0.05; lens.add(l1);
  const l2 = cylinderZ(0.53, 0.56, 0.12, matChrome, 56); l2.position.z = 0.16; lens.add(l2);
  const l3 = cylinderZ(0.51, 0.51, 0.11, matDark, 56); l3.position.z = 0.265; lens.add(l3);
  [0.115, 0.16, 0.205].forEach(function (zz) {
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.546, 0.012, 10, 72), matChrome);
    ridge.position.z = zz;
    lens.add(ridge);
  });
  const lensLip = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.024, 16, 72), matChrome);
  lensLip.position.z = 0.305;
  lens.add(lensLip);

  // Glass "orb" lens with planar UV so the iris texture reads as a disc
  const lensBallGeo = new THREE.SphereGeometry(0.43, 48, 24);
  (function () {
    const pos = lensBallGeo.attributes.position, uv = lensBallGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / 0.86 + 0.5, pos.getY(i) / 0.86 + 0.5);
    }
    uv.needsUpdate = true;
  })();
  const lensBall = new THREE.Mesh(lensBallGeo, matLens);
  lensBall.scale.set(1, 1, 0.34);
  lensBall.position.z = 0.215;
  lens.add(lensBall);

  // Shutter button (chrome + coral dot)
  const shutterGroup = new THREE.Group();
  const SHUTTER_BASE_Y = 1.24;
  shutterGroup.position.set(0.95, SHUTTER_BASE_Y, 0.02);
  camModel.add(shutterGroup);
  const shRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.042, 16, 48), matChrome);
  shRing.rotation.x = Math.PI / 2;
  shutterGroup.add(shRing);
  const shBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.06, 40), matBody);
  shBase.position.y = 0.03;
  shutterGroup.add(shBase);
  const shBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.11, 36), matChromeWarm);
  shBtn.position.y = 0.075;
  shutterGroup.add(shBtn);
  const shDot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 28), matBody);
  shDot.position.y = 0.147;
  shutterGroup.add(shDot);

  // Dials & lever on top
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.13, 18), matChrome);
  dial.position.set(-1.03, 1.295, 0);
  camModel.add(dial);
  const dialTop = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 24), matDark);
  dialTop.position.set(-1.03, 1.368, 0);
  camModel.add(dialTop);
  const lever = roundedBox(0.42, 0.055, 0.12, 0.025, 0.012, matChrome);
  lever.position.set(-0.46, 1.27, 0.06);
  lever.rotation.y = 0.55;
  camModel.add(lever);
  const shoe = roundedBox(0.3, 0.05, 0.22, 0.02, 0.01, matDark);
  shoe.position.set(0.18, 1.265, -0.04);
  camModel.add(shoe);

  // Strap lugs + woven strap hanging on the right
  [0.55, -0.55].forEach(function (sy) {
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 16), matChrome);
    lug.rotation.z = Math.PI / 2;
    lug.position.set(1.4, sy, 0);
    camModel.add(lug);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 12, 28), matChrome);
    ring.position.set(1.47, sy, 0);
    camModel.add(ring);
  });
  const strapGroup = new THREE.Group();
  strapGroup.position.set(1.52, 0.55, 0);
  camModel.add(strapGroup);
  (function () {
    const pts = [
      new THREE.Vector3(1.52, 0.55, 0), new THREE.Vector3(1.98, 0.74, 0.16),
      new THREE.Vector3(2.36, 0.3, 0.28), new THREE.Vector3(2.3, -0.34, 0.3),
      new THREE.Vector3(1.88, -0.72, 0.2), new THREE.Vector3(1.52, -0.55, 0)
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    const geo = new THREE.TubeGeometry(curve, 72, 0.055, 8, false);
    geo.translate(-1.52, -0.55, 0);
    const strap = new THREE.Mesh(geo, matStrap);
    strapGroup.add(strap);
  })();

  // Shutter pulse ring at the lens front
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.66, 64), pulseMat);
  pulseRing.position.set(LENS_POS.x, LENS_POS.y, 0.92);
  camModel.add(pulseRing);

  /* ------------------------------------------------------------------ *
   *  Wildflowers growing out of the lens (spring physics)
   * ------------------------------------------------------------------ */
  const flowerRoot = new THREE.Group();
  rig.add(flowerRoot);

  const petalShape = (function () {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.34, 0.1, 0.4, 0.66, 0.13, 0.96);
    s.bezierCurveTo(0.07, 1.02, -0.07, 1.02, -0.13, 0.96);
    s.bezierCurveTo(-0.4, 0.66, -0.34, 0.1, 0, 0);
    return s;
  })();
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.024, bevelEnabled: false, curveSegments: 7, steps: 1 });
  petalGeo.translate(0, 0, -0.012);
  const leafGeo = new THREE.ExtrudeGeometry(petalShape, { depth: 0.02, bevelEnabled: false, curveSegments: 7, steps: 1 });
  leafGeo.translate(0, 0, -0.01);

  const petalMatCache = {};
  function petalMat(hex) {
    if (!petalMatCache[hex]) {
      petalMatCache[hex] = new THREE.MeshPhysicalMaterial({
        color: hex, roughness: 0.62, metalness: 0.0,
        sheen: 0.4, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff),
        emissive: new THREE.Color(hex), emissiveIntensity: 0.16,
        side: THREE.DoubleSide, envMapIntensity: 0.5, toneMapped: false
      });
    }
    return petalMatCache[hex];
  }
  const centerMatCache = {};
  function centerMat(hex) {
    if (!centerMatCache[hex]) {
      centerMatCache[hex] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.62, metalness: 0.0, envMapIntensity: 0.5, emissive: new THREE.Color(hex), emissiveIntensity: 0.12, toneMapped: false });
    }
    return centerMatCache[hex];
  }

  const FLOWER_TYPES = {
    daisy: { petals: 15, len: 0.58, wScale: 0.95, center: 0xf5a51f, centerR: 0.2, cup: 0.44 },
    cosmos: { petals: 8, len: 0.56, wScale: 1.34, center: 0xffc83a, centerR: 0.15, cup: 0.52 },
    poppy: { petals: 5, len: 0.6, wScale: 1.9, center: 0x33202c, centerR: 0.14, cup: 0.55 },
    butter: { petals: 12, len: 0.46, wScale: 1.0, center: 0xdb7d12, centerR: 0.14, cup: 0.38 },
    white: { petals: 7, len: 0.34, wScale: 1.2, center: 0xffc02e, centerR: 0.1, cup: 0.38 }
  };

  const FLOWER_DEFS = [
    { type: 'daisy', size: 1.06, color: 0xfffaf0, rest: [-0.68, 2.0, 0.02], rotZ: 0.42 },
    { type: 'cosmos', size: 0.98, color: 0xff5f9e, rest: [0.52, 2.02, 0.1], rotZ: -0.28 },
    { type: 'daisy', size: 0.82, color: 0xfff6e6, rest: [-0.04, 2.4, -0.1], rotZ: 0.12 },
    { type: 'poppy', size: 0.78, color: 0xff4f36, rest: [-1.06, 1.14, 0.22], rotZ: 0.6 },
    { type: 'butter', size: 0.76, color: 0xffc93a, rest: [0.98, 2.08, 0.1], rotZ: -0.4 },
    { type: 'white', size: 0.72, color: 0xffffff, rest: [0.56, 1.2, 0.46], rotZ: 0.0 },
    { type: 'cosmos', size: 0.66, color: 0xff8ab5, rest: [1.92, 0.2, 0.3], rotZ: -0.85 },
    { type: 'white', size: 0.68, color: 0xfffdf7, rest: [-1.0, 0.42, 0.4], rotZ: 0.9 },
    { type: 'butter', size: 0.64, color: 0xffd44d, rest: [-0.44, 0.98, 0.55], rotZ: 0.2 },
    { type: 'white', size: 0.62, color: 0xffffff, rest: [0.34, -0.38, 0.45], rotZ: 0.0 },
    { type: 'cosmos', size: 0.78, color: 0xff7ba8, rest: [0.9, 2.54, -0.15], rotZ: -0.3 },
    { type: 'butter', size: 0.62, color: 0xffdd6a, rest: [1.4, 1.6, 0.22], rotZ: -0.45 },
    { type: 'white', size: 0.5, color: 0xffffff, rest: [-1.02, 1.6, 0.3], rotZ: 0.7 },
    { type: 'white', size: 0.46, color: 0xfffdf7, rest: [0.18, 2.64, 0.14], rotZ: -0.2 },
    { type: 'butter', size: 0.48, color: 0xffdd6a, rest: [1.22, 2.16, 0.16], rotZ: -0.5 }
  ];

  const STEM_RADIAL = 6;
  const STEM_TUBULAR = 10;

  function buildStemGeo() {
    const geo = new THREE.BufferGeometry();
    const count = (STEM_TUBULAR + 1) * (STEM_RADIAL + 1);
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const idx = [];
    for (let j = 1; j <= STEM_TUBULAR; j++) {
      for (let i = 1; i <= STEM_RADIAL; i++) {
        const a = (STEM_RADIAL + 1) * (j - 1) + (i - 1);
        const b = (STEM_RADIAL + 1) * j + (i - 1);
        const c = (STEM_RADIAL + 1) * j + i;
        const d = (STEM_RADIAL + 1) * (j - 1) + i;
        idx.push(a, b, d, b, c, d);
      }
    }
    geo.setIndex(idx);
    return geo;
  }

  const _sp = new THREE.Vector3();
  const _stan = new THREE.Vector3();
  const _snor = new THREE.Vector3();
  const _sbin = new THREE.Vector3();

  function updateStem(geo, p0, p1, p2, r0, r1) {
    const pos = geo.attributes.position.array;
    const nor = geo.attributes.normal.array;
    let k = 0;
    for (let j = 0; j <= STEM_TUBULAR; j++) {
      const t = j / STEM_TUBULAR;
      const it = 1 - t;
      _sp.set(
        it * it * p0.x + 2 * it * t * p1.x + t * t * p2.x,
        it * it * p0.y + 2 * it * t * p1.y + t * t * p2.y,
        it * it * p0.z + 2 * it * t * p1.z + t * t * p2.z
      );
      _stan.set(
        2 * it * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
        2 * it * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
        2 * it * (p1.z - p0.z) + 2 * t * (p2.z - p1.z)
      );
      if (_stan.lengthSq() < 1e-8) _stan.set(0, 1, 0);
      _stan.normalize();
      _snor.set(0, 0, 1).cross(_stan);
      if (_snor.lengthSq() < 1e-5) _snor.set(1, 0, 0).cross(_stan);
      _snor.normalize();
      _sbin.copy(_stan).cross(_snor).normalize();
      const r = r0 + (r1 - r0) * t;
      for (let i = 0; i <= STEM_RADIAL; i++) {
        const a = (i / STEM_RADIAL) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = ca * _snor.x + sa * _sbin.x;
        const ny = ca * _snor.y + sa * _sbin.y;
        const nz = ca * _snor.z + sa * _sbin.z;
        pos[k] = _sp.x + nx * r; pos[k + 1] = _sp.y + ny * r; pos[k + 2] = _sp.z + nz * r;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
        k += 3;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
  }

  const flowers = [];

  function makeFlower(def, idx) {
    const type = FLOWER_TYPES[def.type];
    const size = def.size;
    const head = new THREE.Group();
    const pMat = petalMat(def.color);
    const cMat = centerMat(type.center);
    const len = type.len * size;

    for (let i = 0; i < type.petals; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.z = (i / type.petals) * Math.PI * 2 + idx * 0.37;
      const petal = new THREE.Mesh(petalGeo, pMat);
      const jitter = 0.92 + ((i * 73 + idx * 17) % 17) / 100;
      petal.scale.set(len * type.wScale * jitter, len * jitter, len * 0.5);
      petal.rotation.x = type.cup;
      pivot.add(petal);
      head.add(pivot);
    }

    const center = new THREE.Mesh(new THREE.SphereGeometry(type.centerR * size, 18, 12), cMat);
    center.scale.set(1, 1, 0.6);
    center.position.z = Math.cos(type.cup) * len * 0.12 + type.centerR * size * 0.3;
    head.add(center);

    const calyx = new THREE.Mesh(new THREE.ConeGeometry(type.centerR * size * 1.2, 0.16 * size, 10), matStem);
    calyx.rotation.x = -Math.PI / 2;
    calyx.position.z = -0.05 * size;
    head.add(calyx);

    const leafCount = size > 1.05 ? 2 : 1;
    for (let k = 0; k < leafCount; k++) {
      const leaf = new THREE.Mesh(leafGeo, matLeaf);
      const ls = 0.36 * size + k * 0.06;
      leaf.scale.set(ls * 1.5, ls * 1.9, ls);
      leaf.position.set((k ? 0.18 : -0.14) * size, -0.28 * size, -0.12);
      leaf.rotation.set(0.4, 0.2, k ? -1.15 : 1.25);
      head.add(leaf);
    }

    const stemGeo = buildStemGeo();
    const stemMesh = new THREE.Mesh(stemGeo, matStem);
    stemMesh.frustumCulled = false;
    flowerRoot.add(stemMesh);
    flowerRoot.add(head);

    const ang = idx * 2.4;
    const rad = 0.2 * Math.sqrt((idx + 0.5) / FLOWER_DEFS.length);
    const f = {
      def: def,
      head: head,
      stemGeo: stemGeo,
      phase: idx * 1.37 + 0.4,
      k: 13 + (idx % 4) * 3.2,
      c: 2.2 + (idx % 3) * 0.4,
      windAmp: 1.15 + (idx % 5) * 0.22,
      rest: new THREE.Vector3(def.rest[0], def.rest[1], def.rest[2]),
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      originOff: new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.8, -0.24),
      baseRotX: -0.1 + ((idx * 37) % 10 - 5) * 0.02,
      baseRotY: def.rest[0] * 0.16,
      baseRotZ: def.rotZ
    };
    flowers.push(f);
    return f;
  }
  FLOWER_DEFS.forEach(makeFlower);

  /* Floating petal particles (instanced) */
  const PETAL_COUNT = 56;
  const petalInstMat = new THREE.MeshBasicMaterial({ map: petalSpriteTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, opacity: 0.95 });
  const petalsMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.17, 0.23), petalInstMat, PETAL_COUNT);
  petalsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  petalsMesh.frustumCulled = false;
  flowerRoot.add(petalsMesh);

  const petalParticles = [];
  const petalColors = [0xfffaf0, 0xfffaf0, 0xff9fc4, 0xff7fa8, 0xffe07a, 0xff8a6a];
  for (let i = 0; i < PETAL_COUNT; i++) {
    petalParticles.push({
      x: -3.6 + Math.random() * 7.0, y: -1.8 + Math.random() * 6.0, z: 0.2 + Math.random() * 2.2,
      vy: -(0.1 + Math.random() * 0.17), vx: (Math.random() - 0.4) * 0.08, vz: (Math.random() - 0.5) * 0.05,
      rx: Math.random() * 6.28, ry: Math.random() * 6.28, rz: Math.random() * 6.28,
      wx: (Math.random() - 0.5) * 1.7, wy: (Math.random() - 0.5) * 1.5, wz: (Math.random() - 0.5) * 1.2,
      scale: 0.6 + Math.random() * 0.85, phase: Math.random() * 6.28
    });
    petalsMesh.setColorAt(i, new THREE.Color(petalColors[i % petalColors.length]));
  }
  if (petalsMesh.instanceColor) petalsMesh.instanceColor.needsUpdate = true;

  /* ------------------------------------------------------------------ *
   *  Layout: place the camera in the free stage area
   * ------------------------------------------------------------------ */
  const LENS_MOUTH_LOCAL = new THREE.Vector3(LENS_POS.x, LENS_POS.y, 0.86);
  const anchor = new THREE.Vector3();
  let baseX = 0, baseY = 0, baseScale = 1, isMobileLayout = false, flowersPlaced = false;
  const _rest = new THREE.Vector3();
  let samples = null;

  function buildSamples() {
    camGroup.updateMatrix();
    anchor.copy(LENS_MOUTH_LOCAL).applyMatrix4(camGroup.matrix);
    const pts = [];
    const corners = [];
    for (let ix = 0; ix < 2; ix++) for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) {
      corners.push(new THREE.Vector3(ix ? 1.4 : -1.44, iy ? 1.32 : -0.86, iz ? 0.52 : -0.52));
    }
    corners.push(new THREE.Vector3(2.44, 0.3, 0.3), new THREE.Vector3(2.3, -0.74, 0.3), new THREE.Vector3(2.32, 0.76, 0.2));
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i].applyMatrix4(camGroup.matrix);
      pts.push({ x: c.x, y: c.y, z: c.z });
    }
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      const r = FLOWER_TYPES[f.def.type].len * f.def.size * 1.08 + 0.14;
      const cx = anchor.x + f.rest.x, cy = anchor.y + f.rest.y, cz = anchor.z + f.rest.z;
      pts.push({ x: cx + r, y: cy, z: cz }, { x: cx - r, y: cy, z: cz }, { x: cx, y: cy + r, z: cz }, { x: cx, y: cy - r, z: cz }, { x: cx, y: cy, z: cz + 0.12 });
    }
    return pts;
  }

  function layout() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();

    isMobileLayout = w <= 900;
    if (!samples) samples = buildSamples();

    let xpx, ypx, availW, availH;
    if (!isMobileLayout) {
      const pr = panelEl ? panelEl.getBoundingClientRect() : { left: w * 0.58 };
      const leftW = Math.max(300, pr.left + 6);
      xpx = leftW * 0.5;
      ypx = h * 0.5 + 6;
      availW = leftW * 0.93;
      availH = h * 0.84;
    } else {
      const gap = gapEl || document.getElementById('stageGap');
      const gr = gap ? gap.getBoundingClientRect() : { left: 0, top: h * 0.2, width: w, height: h * 0.4 };
      xpx = gr.left + gr.width / 2;
      ypx = gr.top + gr.height / 2;
      availW = gr.width * 0.98;
      availH = Math.max(140, gr.height) * 0.99;
    }

    // Perspective-aware fit: project the assembly bounds and converge scale + position
    const focal = (h / 2) / Math.tan((cam.fov * Math.PI / 180) / 2);
    const camZ = cam.position.z;
    let s = Math.min(availW / (4.4 * focal / camZ), availH / (4.0 * focal / camZ));
    let rx = 0, ry = 0;
    for (let iter = 0; iter < 7; iter++) {
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, sumMag = 0;
      for (let i = 0; i < samples.length; i++) {
        const p = samples[i];
        const mag = focal / Math.max(1, camZ - s * p.z);
        const sx = w / 2 + (rx + s * p.x) * mag;
        const sy = h / 2 - (ry + s * p.y) * mag;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
        sumMag += mag;
      }
      const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);
      const k = Math.min(availW / bw, availH / bh);
      s = Math.min(1.6, Math.max(0.22, s * k));
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      const magAvg = sumMag / samples.length;
      rx += (xpx - cx) / magAvg;
      ry -= (ypx - cy) / magAvg;
    }

    baseScale = s;
    baseX = rx;
    baseY = ry;
    rig.position.set(baseX, baseY, 0);
    rig.scale.setScalar(s);
    rig.updateMatrixWorld(true);

    if (!flowersPlaced) {
      flowersPlaced = true;
      for (let i = 0; i < flowers.length; i++) {
        const f = flowers[i];
        _rest.copy(f.rest).add(anchor);
        f.pos.copy(_rest);
        f.vel.set(0, 0, 0);
      }
    }
  }

  const panelEl = document.getElementById('panel');
  const gapEl = document.getElementById('stageGap');

  /* ------------------------------------------------------------------ *
   *  Pointer, parallax & cursor repulsion
   * ------------------------------------------------------------------ */
  const pointer = { tx: 0, ty: 0, x: 0, y: 0, active: false, touch: false, lastMove: 0 };
  const cursor = new THREE.Vector3(99, 99, 0.55);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const cursorPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.55);
  const hitWorld = new THREE.Vector3();

  function setPointer(clientX, clientY, isTouch) {
    const w = window.innerWidth, h = window.innerHeight;
    pointer.tx = (clientX / w) * 2 - 1;
    pointer.ty = (clientY / h) * 2 - 1;
    pointer.active = true;
    pointer.touch = !!isTouch;
    pointer.lastMove = performance.now();
    ndc.set(pointer.tx, -pointer.ty);
    raycaster.setFromCamera(ndc, cam);
    if (raycaster.ray.intersectPlane(cursorPlane, hitWorld)) {
      cursor.copy(hitWorld);
      rig.worldToLocal(cursor);
    }
  }

  window.addEventListener('pointermove', function (e) { setPointer(e.clientX, e.clientY, e.pointerType === 'touch'); }, { passive: true });
  window.addEventListener('pointerdown', function (e) { setPointer(e.clientX, e.clientY, e.pointerType === 'touch'); }, { passive: true });
  document.addEventListener('pointerleave', function () {
    pointer.active = false;
    pointer.tx = 0; pointer.ty = 0;
  });

  canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (isMobileLayout) {
      const gap = gapEl || document.getElementById('stageGap');
      if (gap) {
        const gr = gap.getBoundingClientRect();
        if (e.clientY < gr.top - 6 || e.clientY > gr.bottom + 6) return;
      }
    }
    if (opts.onShutter) opts.onShutter();
  });

  /* ------------------------------------------------------------------ *
   *  Animation state
   * ------------------------------------------------------------------ */
  let press = 0, pulse = 0, flashLevel = 0, nudge = 0;
  let windT = 0, t = 0;
  let last = 0, raf = 0, ready = false;

  function shutter() {
    press = 1;
    pulse = 1;
    flashLevel = 1;
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      f.vel.y += 0.55 + Math.random() * 0.6;
      f.vel.x += (Math.random() - 0.5) * 0.55;
      f.vel.z += 0.3 + Math.random() * 0.35;
    }
  }
  function pulseCam() {
    pulse = Math.max(pulse, 0.55);
    nudge = 1;
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      f.vel.y += 0.3 + Math.random() * 0.2;
    }
  }

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const dummy = new THREE.Object3D();

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (document.hidden) { last = now; return; }
    if (!last) last = now;
    const dt = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
    last = now;
    t += dt;
    windT += dt;

    // --- decays -----------------------------------------------------------
    press = Math.max(0, press - dt * 5.2);
    pulse = Math.max(0, pulse - dt * 2.2);
    flashLevel = Math.max(0, flashLevel - dt * 6.5);
    nudge = Math.max(0, nudge - dt * 3.2);

    // --- parallax ---------------------------------------------------------
    const fol = Math.min(1, dt * 4.2);
    pointer.x += (pointer.tx - pointer.x) * fol;
    pointer.y += (pointer.ty - pointer.y) * fol;
    const px = reduceMotion ? 0 : pointer.x;
    const py = reduceMotion ? 0 : pointer.y;

    rig.rotation.y = px * 0.15 + Math.sin(t * 0.45) * 0.028;
    rig.rotation.x = -py * 0.085 + Math.sin(t * 0.7) * 0.014;
    rig.rotation.z = Math.sin(t * 0.6) * 0.016 + nudge * 0.02;
    rig.position.x = baseX + px * 0.14 + Math.sin(t * 0.5) * 0.03;
    rig.position.y = baseY + (reduceMotion ? 0 : Math.sin(t * 0.9) * 0.075) - py * 0.05 + nudge * 0.06;
    rig.scale.setScalar(baseScale * (1 + nudge * 0.035));

    // --- camera micro-animation ------------------------------------------
    camGroup.position.z = -press * 0.12;
    camGroup.rotation.x = BASE_CAM_ROT.x + press * 0.05;
    camGroup.rotation.z = BASE_CAM_ROT.z - press * 0.02;
    shutterGroup.position.y = SHUTTER_BASE_Y - press * 0.055;
    strapGroup.rotation.z = Math.sin(t * 1.05) * 0.05 + Math.sin(t * 2.3) * 0.015 + press * 0.06;

    pulseRing.scale.setScalar(1 + pulse * 1.9);
    pulseMat.opacity = pulse * 0.85;
    pulseRing.lookAt(cam.position);

    flashLight.intensity = flashLevel * 10;
    flashLight.position.set(rig.position.x - 0.4, rig.position.y + 0.4, 3.0);

    // --- flowers ----------------------------------------------------------
    if (pointer.active && pointer.touch && performance.now() - pointer.lastMove > 1900) pointer.active = false;
    const windScale = reduceMotion ? 0.3 : 1;
    const gust = Math.pow(Math.max(0, Math.sin(windT * 0.33 + 0.6)), 5) * 2.2 * windScale;

    rig.updateMatrixWorld(true);
    const repelling = pointer.active && !reduceMotion;

    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      _rest.copy(f.rest).add(anchor);
      const ax = -f.k * (f.pos.x - _rest.x) + (Math.sin(windT * 1.25 + f.phase) + Math.sin(windT * 2.6 + f.phase * 1.7) * 0.45) * f.windAmp * windScale + gust * f.windAmp * 0.8;
      const ay = -f.k * (f.pos.y - _rest.y) + (Math.cos(windT * 0.95 + f.phase * 0.8) * 0.55 + Math.sin(windT * 2.1 + f.phase) * 0.3) * f.windAmp * windScale;
      const az = -f.k * (f.pos.z - _rest.z) + Math.sin(windT * 1.5 + f.phase * 1.3) * 0.35 * f.windAmp * windScale;

      let fx = ax, fy = ay, fz = az;
      if (repelling) {
        const dx = f.pos.x - cursor.x;
        const dy = f.pos.y - cursor.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const R = 1.15;
        if (dist < R) {
          const fall = 1 - dist / R;
          const push = 46 * fall * fall;
          fx += (dx / (dist + 0.001)) * push;
          fy += (dy / (dist + 0.001)) * push;
          fz += 6 * fall;
        }
      }
      f.vel.x += fx * dt; f.vel.y += fy * dt; f.vel.z += fz * dt;
      f.vel.multiplyScalar(Math.exp(-f.c * dt));
      f.pos.addScaledVector(f.vel, dt);

      let ox = f.pos.x - _rest.x, oy = f.pos.y - _rest.y, oz = f.pos.z - _rest.z;
      const offLen = Math.sqrt(ox * ox + oy * oy + oz * oz);
      if (offLen > 1.35) {
        const sc = 1.35 / offLen;
        f.pos.set(_rest.x + ox * sc, _rest.y + oy * sc, _rest.z + oz * sc);
        f.vel.multiplyScalar(0.5);
        ox *= sc; oy *= sc; oz *= sc;
      }

      f.head.position.copy(f.pos);
      f.head.rotation.set(
        f.baseRotX + oy * 0.65 + f.vel.y * 0.035 + Math.sin(windT * 1.9 + f.phase) * 0.05 * windScale,
        f.baseRotY - ox * 0.65 - f.vel.x * 0.035 + Math.cos(windT * 1.4 + f.phase) * 0.06 * windScale,
        f.baseRotZ + ox * 0.35 + Math.sin(windT * 1.6 + f.phase * 1.2) * 0.05 * windScale
      );

      p0.copy(anchor).add(f.originOff);
      p1.set(
        (p0.x + f.pos.x) * 0.5 + f.rest.x * 0.16,
        (p0.y + f.pos.y) * 0.5 - 0.1 - f.rest.y * 0.05,
        (p0.z + f.pos.z) * 0.5 + 0.16
      );
      p2.set(f.pos.x, f.pos.y, f.pos.z - 0.06);
      updateStem(f.stemGeo, p0, p1, p2, 0.05 * f.def.size + 0.012, 0.026 * f.def.size + 0.008);
    }

    // --- drifting petals --------------------------------------------------
    const petalWind = gust * 0.5 + 0.18;
    for (let i = 0; i < PETAL_COUNT; i++) {
      const pt = petalParticles[i];
      pt.y += pt.vy * dt * (reduceMotion ? 0.35 : 1);
      pt.x += (pt.vx + Math.sin(windT * 0.8 + pt.phase) * 0.16 + petalWind * 0.3) * dt;
      pt.z += (pt.vz + Math.cos(windT * 0.6 + pt.phase) * 0.06) * dt;
      pt.rx += pt.wx * dt * (reduceMotion ? 0.3 : 1);
      pt.ry += pt.wy * dt * (reduceMotion ? 0.3 : 1);
      pt.rz += pt.wz * dt * (reduceMotion ? 0.3 : 1);
      if (pt.y < -2.4) { pt.y = 3.3 + Math.random() * 0.9; pt.x = -3.4 + Math.random() * 6.6; }
      if (pt.x < -3.9) pt.x = 3.1; else if (pt.x > 3.1) pt.x = -3.7;
      dummy.position.set(pt.x, pt.y, pt.z);
      dummy.rotation.set(pt.rx, pt.ry, pt.rz);
      dummy.scale.setScalar(pt.scale);
      dummy.updateMatrix();
      petalsMesh.setMatrixAt(i, dummy.matrix);
    }
    petalsMesh.instanceMatrix.needsUpdate = true;

    renderer.render(scene, cam);
    if (!ready) {
      ready = true;
      if (opts.onReady) opts.onReady();
    }
  }

  /* ------------------------------------------------------------------ *
   *  Resize handling & start
   * ------------------------------------------------------------------ */
  let resizeTimer = 0;
  function scheduleLayout() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(layout, 60);
  }
  window.addEventListener('resize', scheduleLayout);
  window.addEventListener('orientationchange', scheduleLayout);

  layout();
  if (window.ResizeObserver) {
    try {
      const ro = new ResizeObserver(function () { scheduleLayout(); });
      if (panelEl) ro.observe(panelEl);
      if (gapEl) ro.observe(gapEl);
    } catch (e) { /* ignore */ }
  }
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(function () { layout(); }).catch(function () {});
  }
  window.setTimeout(layout, 350);
  window.setTimeout(layout, 1200);

  raf = requestAnimationFrame(function (now) { last = now; tick(now); });

  return {
    shutter: shutter,
    pulse: pulseCam,
    layout: layout,
    dispose: function () {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', scheduleLayout);
      try { renderer.dispose(); } catch (e) {}
    }
  };
}
