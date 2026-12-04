/* ==========================================================================
   Technical & Sci-Fi Thematic Interactive 3D Background Engine
   Features:
   - Tilted 3D Holographic CAD / Perspective Cyber Grid with Depth Fog
   - 3D Orthogonal Circuit Bus Traces with Animated Data-Packet Pulses
   - Tilted Holographic Radar / HUD Concentric Rings & Tick Markers
   - Floating Hexagonal Cyber-Lattice Core & Depth Telemetry Particles
   - Smooth mouse-following 3D camera banking & scroll-driven Z/Y parallax
   ========================================================================== */

function getThemePalette() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    isLight,
    bgHex: isLight ? 0xf3f6fb : 0x060913,
    tealHex: isLight ? 0x0f766e : 0x2dd4bf,
    cyanHex: isLight ? 0x0284c7 : 0x38bdf8,
    indigoHex: isLight ? 0x4f46e5 : 0x818cf8,
    gridHex: isLight ? 0x0f766e : 0x1e3a5f,
    tealRgba: (a) => (isLight ? `rgba(15, 118, 110, ${(a * 0.65).toFixed(3)})` : `rgba(45, 212, 191, ${a.toFixed(3)})`),
    cyanRgba: (a) => (isLight ? `rgba(2, 132, 199, ${(a * 0.65).toFixed(3)})` : `rgba(56, 189, 248, ${a.toFixed(3)})`),
    indigoRgba: (a) => (isLight ? `rgba(79, 70, 229, ${(a * 0.5).toFixed(3)})` : `rgba(129, 140, 248, ${a.toFixed(3)})`)
  };
}

/* --------------------------------------------------------------------------
   Zero-Dependency 3D Matrix Sci-Fi Fallback (60fps if WebGL/CDN unavailable)
   -------------------------------------------------------------------------- */
function initSciFiSoftware3D(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isMobile = window.innerWidth < 768;
  let width = 0;
  let height = 0;
  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function project(x, y, z, camX, camY) {
    const fov = 560;
    const dist = fov + z;
    if (dist <= 30) return null;
    const scale = fov / dist;
    return {
      x: width / 2 + (x - camX * 120) * scale,
      y: height / 2 + (y - camY * 90) * scale,
      scale,
      z
    };
  }

  function rotateXYZ([x, y, z], ax, ay, az = 0) {
    const cx = Math.cos(ax), sx = Math.sin(ax);
    const y1 = y * cx - z * sx;
    const z1 = y * sx + z * cx;
    const cy = Math.cos(ay), sy = Math.sin(ay);
    const x2 = x * cy + z1 * sy;
    const z2 = -x * sy + z1 * cy;
    const cz = Math.cos(az), sz = Math.sin(az);
    return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
  }

  // Orthogonal 3D PCB / Circuit Bus Traces + travelling packets
  const circuits = [
    { pts: [[-560, -180, 120], [-280, -180, 120], [-200, -100, 180], [80, -100, 180]], speed: 0.45, offset: 0.1, tint: 'teal' },
    { pts: [[560, 140, 160], [280, 140, 160], [210, 60, 240], [-90, 60, 240]], speed: 0.38, offset: 0.5, tint: 'cyan' },
    { pts: [[-520, 240, 220], [-240, 240, 220], [-160, 170, 300], [180, 170, 300]], speed: 0.32, offset: 0.8, tint: 'teal' },
    { pts: [[540, -240, 260], [260, -240, 260], [190, -160, 320], [-140, -160, 320]], speed: 0.42, offset: 0.3, tint: 'indigo' }
  ];

  // Hexagonal Prism Wireframe Nodes
  function makeHexPrism(r, h) {
    const verts = [];
    const edges = [];
    for (let k = 0; k < 2; k += 1) {
      const y = k === 0 ? -h / 2 : h / 2;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        verts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
        const next = ((i + 1) % 6) + k * 6;
        edges.push([i + k * 6, next]);
        if (k === 0) edges.push([i, i + 6]);
      }
    }
    return { verts, edges };
  }
  const hexPrism = makeHexPrism(54, 42);

  // Depth telemetry particles
  const pCount = isMobile ? 20 : 42;
  const particles = Array.from({ length: pCount }, () => ({
    x: (Math.random() - 0.5) * 1200,
    y: (Math.random() - 0.5) * 760,
    z: Math.random() * 440 + 40,
    vz: -(Math.random() * 0.7 + 0.35),
    tint: Math.random() > 0.5 ? 'teal' : 'cyan'
  }));

  let targetMX = 0;
  let targetMY = 0;
  let smoothMX = 0;
  let smoothMY = 0;
  let scrollNorm = 0;

  if (!isMobile) {
    window.addEventListener(
      'pointermove',
      (e) => {
        targetMX = (e.clientX / window.innerWidth - 0.5) * 1.4;
        targetMY = (e.clientY / window.innerHeight - 0.5) * 1.1;
      },
      { passive: true }
    );
  }

  const updateScroll = () => {
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollNorm = window.scrollY / maxS;
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  let t = 0;
  const render = () => {
    requestAnimationFrame(render);
    if (document.hidden) return;

    t += 0.012;
    smoothMX += (targetMX - smoothMX) * 0.05;
    smoothMY += (targetMY - smoothMY) * 0.05;
    const scrollOffset = (scrollNorm - 0.5) * 240;

    ctx.clearRect(0, 0, width, height);
    const pal = getThemePalette();

    // 1. 3D Tilted Cyber Floor Perspective Grid (y = 240 down plane)
    const floorY = 235 - scrollOffset * 0.35;
    const gridCols = isMobile ? 10 : 16;
    const gridRows = 10;
    const spacingX = 130;
    const spacingZ = 85;
    const zFlow = (t * 45 + scrollNorm * 220) % spacingZ;

    ctx.lineWidth = 1;
    // Longitudinal perspective rails
    for (let c = -gridCols / 2; c <= gridCols / 2; c += 1) {
      const wx = c * spacingX;
      const pNear = project(wx, floorY, 20, smoothMX, smoothMY);
      const pFar = project(wx, floorY, gridRows * spacingZ, smoothMX, smoothMY);
      if (!pNear || !pFar) continue;
      ctx.strokeStyle = pal.cyanRgba(c % 2 === 0 ? 0.14 : 0.07);
      ctx.beginPath();
      ctx.moveTo(pNear.x, pNear.y);
      ctx.lineTo(pFar.x, pFar.y);
      ctx.stroke();
    }
    // Cross depth scan lines
    for (let r = 0; r < gridRows; r += 1) {
      const wz = r * spacingZ + (spacingZ - zFlow) + 20;
      const pL = project(-(gridCols / 2) * spacingX, floorY, wz, smoothMX, smoothMY);
      const pR = project((gridCols / 2) * spacingX, floorY, wz, smoothMX, smoothMY);
      if (!pL || !pR) continue;
      const depthFade = Math.max(0.03, 0.17 * (1 - wz / (gridRows * spacingZ + 80)));
      ctx.strokeStyle = pal.tealRgba(depthFade);
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
    }

    // 2. Holographic HUD Concentric Radar Rings + Degree Ticks (Upper-Left Peripheral)
    const hudCenter = { ox: -width * 0.32, oy: -height * 0.2 - scrollOffset * 0.3, oz: 280 };
    [170, 128, 88].forEach((radius, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      const segs = idx === 1 ? 24 : 40;
      ctx.strokeStyle = idx === 1 ? pal.cyanRgba(0.18) : pal.tealRgba(0.14);
      ctx.lineWidth = idx === 0 ? 1.2 : 1;
      for (let s = 0; s < segs; s += 1) {
        if (idx === 1 && s % 2 === 1) continue; // dashed telemetry arc
        const a0 = (s / segs) * Math.PI * 2 + t * 0.18 * dir;
        const a1 = ((s + 0.75) / segs) * Math.PI * 2 + t * 0.18 * dir;
        const v0 = rotateXYZ([Math.cos(a0) * radius, Math.sin(a0) * radius, 0], 0.55, -0.35);
        const v1 = rotateXYZ([Math.cos(a1) * radius, Math.sin(a1) * radius, 0], 0.55, -0.35);
        const p0 = project(v0[0] + hudCenter.ox, v0[1] + hudCenter.oy, v0[2] + hudCenter.oz, smoothMX, smoothMY);
        const p1 = project(v1[0] + hudCenter.ox, v1[1] + hudCenter.oy, v1[2] + hudCenter.oz, smoothMX, smoothMY);
        if (!p0 || !p1) continue;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
    });

    // 3. Orthogonal 3D Circuit Bus Traces + Glowing Data Packets
    circuits.forEach((c) => {
      const projected = c.pts
        .map(([px, py, pz]) => project(px, py - scrollOffset * 0.5, pz, smoothMX, smoothMY))
        .filter(Boolean);
      if (projected.length < 2) return;

      const colorFn = c.tint === 'teal' ? pal.tealRgba : c.tint === 'cyan' ? pal.cyanRgba : pal.indigoRgba;
      ctx.strokeStyle = colorFn(0.16);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(projected[0].x, projected[0].y);
      for (let i = 1; i < projected.length; i += 1) {
        ctx.lineTo(projected[i].x, projected[i].y);
      }
      ctx.stroke();

      // Circuit Node Junction Dots
      projected.forEach((pt) => {
        ctx.fillStyle = colorFn(0.32);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.2 * pt.scale, 0, Math.PI * 2);
        ctx.fill();
      });

      // Travelling Data-Packet Pulse
      const progress = (t * c.speed + c.offset) % 1;
      const segFloat = progress * (projected.length - 1);
      const segIdx = Math.min(projected.length - 2, Math.floor(segFloat));
      const frac = segFloat - segIdx;
      const a = projected[segIdx];
      const b = projected[segIdx + 1];
      const px = a.x + (b.x - a.x) * frac;
      const py = a.y + (b.y - a.y) * frac;

      ctx.fillStyle = colorFn(0.85);
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Floating Hexagonal Cyber-Lattice Cores (Right & Lower-Left)
    [
      { ox: width * 0.34, oy: -height * 0.14 - scrollOffset * 0.45, oz: 240, ax: 0.45 + t * 0.18, ay: t * 0.25, colorFn: pal.cyanRgba },
      { ox: -width * 0.31, oy: height * 0.22 - scrollOffset * 0.65, oz: 290, ax: -0.35 + t * 0.14, ay: -t * 0.22, colorFn: pal.tealRgba }
    ].forEach((core) => {
      const verts = hexPrism.verts.map((v) => {
        const [rx, ry, rz] = rotateXYZ(v, core.ax, core.ay);
        return project(rx + core.ox, ry + core.oy, rz + core.oz, smoothMX, smoothMY);
      });
      ctx.strokeStyle = core.colorFn(0.22);
      ctx.lineWidth = 1.15;
      hexPrism.edges.forEach(([i, j]) => {
        const p0 = verts[i];
        const p1 = verts[j];
        if (!p0 || !p1) return;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      });
    });

    // 5. Subtle Depth Telemetry Particles flowing toward viewer
    particles.forEach((pt) => {
      pt.z += pt.vz;
      if (pt.z < 30) {
        pt.z = 480;
        pt.x = (Math.random() - 0.5) * 1200;
        pt.y = (Math.random() - 0.5) * 760;
      }
      const p = project(pt.x, pt.y - scrollOffset * 0.4, pt.z, smoothMX, smoothMY);
      if (!p) return;
      const alpha = Math.max(0.08, Math.min(0.45, 0.45 * (1 - pt.z / 520)));
      ctx.fillStyle = pt.tint === 'teal' ? pal.tealRgba(alpha) : pal.cyanRgba(alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.9, 1.7 * p.scale), 0, Math.PI * 2);
      ctx.fill();
    });
  };

  render();
}

/* --------------------------------------------------------------------------
   Three.js WebGL Technical Sci-Fi Holographic CAD 3D Scene
   -------------------------------------------------------------------------- */
export async function initGlobal3DBackground() {
  const canvas = document.getElementById('global-3d-canvas');
  if (!canvas) return;

  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060913, 0.045);

    const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.4, 11);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    // 1. 3D Holographic Cyber Perspective Floor Grid (Two layered infinite-feel grids)
    const gridA = new THREE.GridHelper(48, 36, 0x2dd4bf, 0x164e63);
    gridA.position.set(0, -4.2, -6);
    gridA.material.transparent = true;
    gridA.material.opacity = 0.22;
    scene.add(gridA);

    const gridB = new THREE.GridHelper(48, 36, 0x38bdf8, 0x1e293b);
    gridB.position.set(0, -4.2, -54);
    gridB.material.transparent = true;
    gridB.material.opacity = 0.22;
    scene.add(gridB);

    // Subtle upper architectural ceiling/horizon scanner line grid
    const ceilingGrid = new THREE.GridHelper(44, 22, 0x818cf8, 0x1e293b);
    ceilingGrid.position.set(0, 7.2, -16);
    ceilingGrid.material.transparent = true;
    ceilingGrid.material.opacity = 0.09;
    scene.add(ceilingGrid);

    // 2. Holographic HUD Concentric Radar & Telemetry Rings (Upper-Left Peripheral)
    const hudGroup = new THREE.Group();
    hudGroup.position.set(-6.4, 2.8, -5.5);
    hudGroup.rotation.set(0.45, 0.35, 0);

    const hudMatTeal = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, wireframe: true, transparent: true, opacity: 0.2 });
    const hudMatCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.22 });

    const ringOuter = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.66, 48), hudMatTeal);
    const ringMid = new THREE.Mesh(new THREE.RingGeometry(1.85, 1.94, 24, 1, 0, Math.PI * 1.45), hudMatCyan);
    const ringInner = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.2, 32), hudMatTeal);
    hudGroup.add(ringOuter, ringMid, ringInner);
    scene.add(hudGroup);

    // 3. Floating Hexagonal Cyber-Lattice Cores (Right & Lower-Left)
    const hexMatA = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.24 });
    const hexCoreA = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.9, 6, 1, false), hexMatA);
    hexCoreA.position.set(6.8, 1.8, -4.8);
    scene.add(hexCoreA);

    const hexMatB = new THREE.MeshBasicMaterial({ color: 0x2dd4bf, wireframe: true, transparent: true, opacity: 0.2 });
    const hexCoreB = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.7, 6, 1, false), hexMatB);
    hexCoreB.position.set(-5.8, -1.6, -4.0);
    scene.add(hexCoreB);

    // 4. Orthogonal 3D Circuit Bus Traces + Glowing Data-Packet Pulses
    const busGroup = new THREE.Group();
    const traceDefs = [
      { pts: [[-9, 3.2, -3], [-4.5, 3.2, -3], [-3.2, 2.0, -5], [2.4, 2.0, -5]], color: 0x2dd4bf, speed: 0.34 },
      { pts: [[9, -1.8, -3.5], [4.6, -1.8, -3.5], [3.4, -0.6, -5.5], [-2.5, -0.6, -5.5]], color: 0x38bdf8, speed: 0.28 },
      { pts: [[-8.5, -3.2, -4.5], [-4.0, -3.2, -4.5], [-2.8, -2.1, -6.5], [3.2, -2.1, -6.5]], color: 0x2dd4bf, speed: 0.24 },
      { pts: [[8.5, 3.4, -5], [4.2, 3.4, -5], [2.9, 2.2, -7], [-3.0, 2.2, -7]], color: 0x818cf8, speed: 0.3 }
    ];

    const traceMatTeal = new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.22 });
    const traceMatCyan = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22 });
    const packets = [];

    traceDefs.forEach((tr) => {
      const vecs = tr.pts.map(([x, y, z]) => new THREE.Vector3(x, y, z));
      const geo = new THREE.BufferGeometry().setFromPoints(vecs);
      const line = new THREE.Line(geo, tr.color === 0x38bdf8 ? traceMatCyan : traceMatTeal);
      busGroup.add(line);

      const pktMat = new THREE.MeshBasicMaterial({ color: tr.color, transparent: true, opacity: 0.85 });
      const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), pktMat);
      busGroup.add(pkt);
      packets.push({ mesh: pkt, vecs, speed: tr.speed, offset: Math.random() });
    });
    scene.add(busGroup);

    // 5. Depth Telemetry Particle Stream
    const pCount = isMobile ? 28 : 56;
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i += 1) {
      pArr[i * 3] = (Math.random() - 0.5) * 24;
      pArr[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pArr[i * 3 + 2] = -Math.random() * 22;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x5eead4, size: 0.085, transparent: true, opacity: 0.52 });
    scene.add(new THREE.Points(pGeo, pMat));

    // Theme Color Synchronization
    const syncColors = () => {
      const pal = getThemePalette();
      scene.fog.color.setHex(pal.bgHex);
      gridA.material.opacity = pal.isLight ? 0.14 : 0.22;
      gridB.material.opacity = pal.isLight ? 0.14 : 0.22;
      ceilingGrid.material.opacity = pal.isLight ? 0.06 : 0.09;
      hudMatTeal.color.setHex(pal.tealHex);
      hudMatCyan.color.setHex(pal.cyanHex);
      hexMatA.color.setHex(pal.cyanHex);
      hexMatB.color.setHex(pal.tealHex);
      pMat.color.setHex(pal.tealHex);
      pMat.opacity = pal.isLight ? 0.35 : 0.52;
    };
    syncColors();
    new MutationObserver(syncColors).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    // Interactive Mouse Banking & Scroll Forward Drift
    let mouseX = 0;
    let mouseY = 0;
    let scrollRatio = 0;

    if (!isMobile) {
      window.addEventListener(
        'pointermove',
        (e) => {
          mouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
          mouseY = (e.clientY / window.innerHeight - 0.5) * 0.9;
        },
        { passive: true }
      );
    }

    const updateScroll = () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = window.scrollY / maxS;
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    window.addEventListener(
      'resize',
      () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight, false);
      },
      { passive: true }
    );

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      if (document.hidden) return;

      const t = clock.getElapsedTime();

      // Smooth forward cyber-floor scan + scroll parallax
      const flowZ = (t * 0.85 + scrollRatio * 8) % 48;
      gridA.position.z = -6 + flowZ;
      gridB.position.z = -54 + flowZ;
      if (gridA.position.z > 18) gridA.position.z -= 48;
      if (gridB.position.z > 18) gridB.position.z -= 48;

      // Subtle camera mouse-follow & vertical scroll depth
      const targetCamX = mouseX * 0.7;
      const targetCamY = 1.4 - mouseY * 0.45 - scrollRatio * 1.6;
      camera.position.x += (targetCamX - camera.position.x) * 0.045;
      camera.position.y += (targetCamY - camera.position.y) * 0.045;
      camera.lookAt(0, -0.4 - scrollRatio * 1.1, -10);

      // Rotate HUD radar rings
      ringOuter.rotation.z = t * 0.12;
      ringMid.rotation.z = -t * 0.22;
      ringInner.rotation.z = t * 0.3;

      // Rotate Hex Cyber Cores
      hexCoreA.rotation.y = t * 0.24;
      hexCoreA.rotation.x = 0.4 + Math.sin(t * 0.5) * 0.12;
      hexCoreA.position.y = 1.8 + Math.sin(t * 0.8) * 0.28;

      hexCoreB.rotation.y = -t * 0.2;
      hexCoreB.rotation.z = 0.35 + Math.cos(t * 0.45) * 0.1;
      hexCoreB.position.y = -1.6 + Math.cos(t * 0.75) * 0.25;

      // Move data packets cleanly along circuit bus traces
      packets.forEach((p) => {
        const u = (t * p.speed + p.offset) % 1;
        const segFloat = u * (p.vecs.length - 1);
        const idx = Math.min(p.vecs.length - 2, Math.floor(segFloat));
        const frac = segFloat - idx;
        p.mesh.position.lerpVectors(p.vecs[idx], p.vecs[idx + 1], frac);
      });

      // Stream forward telemetry particles
      for (let i = 0; i < pCount; i += 1) {
        const iz = i * 3 + 2;
        pArr[iz] += 0.032;
        if (pArr[iz] > 4) pArr[iz] = -20;
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();
  } catch {
    initSciFiSoftware3D(canvas);
  }
}
