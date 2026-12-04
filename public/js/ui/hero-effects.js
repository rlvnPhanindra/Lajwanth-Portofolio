/* ==========================================================================
   Hero Typewriter, Ambient Constellation & Interactive 3D Orbital Model
   Supports WebGL Three.js (CDN) + Built-in Zero-Dependency 3D Projection Engine
   ========================================================================== */

const ROLES = [
  'Aspiring Software Developer',
  'NIT Calicut Cryptography Research Intern',
  'Full-Stack & Applied AI Engineer',
  'B.Tech IT ’27 • CGPA 8.82'
];

function initTypewriter() {
  const target = document.getElementById('typewriter-role');
  if (!target) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.textContent = ROLES[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = ROLES[0].length;
  let deleting = false;

  function tick() {
    const current = ROLES[roleIndex];
    if (!deleting) {
      charIndex += 1;
      target.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        deleting = true;
        setTimeout(tick, 1900);
        return;
      }
      setTimeout(tick, 45);
    } else {
      charIndex -= 1;
      target.textContent = current.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % ROLES.length;
        setTimeout(tick, 280);
        return;
      }
      setTimeout(tick, 24);
    }
  }

  setTimeout(() => {
    deleting = true;
    tick();
  }, 2200);
}

/* 1. Ambient Constellation Background (#hero-bg-canvas) */
function initBackgroundConstellation() {
  const canvas = document.getElementById('hero-bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 28 : 60;

  let width = 0;
  let height = 0;
  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || 680;
    canvas.width = width;
    canvas.height = height;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const nodes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    r: Math.random() * 1.9 + 0.9
  }));

  let pointer = { x: -9999, y: -9999 };
  if (!isMobile) {
    window.addEventListener(
      'pointermove',
      (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      },
      { passive: true }
    );
  }

  let visible = true;
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    obs.observe(canvas);
  }

  const draw = () => {
    if (!reduced) requestAnimationFrame(draw);
    if (!visible || document.hidden) return;

    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const dotColor = isLight ? 'rgba(15, 118, 110, 0.45)' : 'rgba(45, 212, 191, 0.55)';
    const lineRgb = isLight ? '15, 118, 110' : '56, 189, 248';

    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      if (!reduced) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();

      if (!isMobile) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const d = Math.hypot(dx, dy);
          if (d < 120) {
            ctx.strokeStyle = `rgba(${lineRgb}, ${((1 - d / 120) * 0.16).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
        const pd = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        if (pd < 150) {
          ctx.strokeStyle = `rgba(45, 212, 191, ${((1 - pd / 150) * 0.35).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }
  };

  draw();
}

/* 2. Built-in 3D Software Projection Engine (Orbital Rings + Icosahedron Cage) */
function initSoftware3DOrbit(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = 440;
  canvas.width = size;
  canvas.height = size;
  const cx = size / 2;
  const cy = size / 2;

  // Build 12 icosahedron vertices
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i += 1) {
    for (let j = i + 1; j < rawVerts.length; j += 1) {
      const d = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }

  function makeRing(radius, tiltX, tiltZ, segments = 64) {
    const pts = [];
    for (let i = 0; i < segments; i += 1) {
      const a = (i / segments) * Math.PI * 2;
      let x = Math.cos(a) * radius;
      let y = Math.sin(a) * radius;
      let z = 0;
      // Rotate around X
      const y1 = y * Math.cos(tiltX) - z * Math.sin(tiltX);
      const z1 = y * Math.sin(tiltX) + z * Math.cos(tiltX);
      y = y1;
      z = z1;
      // Rotate around Z
      const x2 = x * Math.cos(tiltZ) - y * Math.sin(tiltZ);
      const y2 = x * Math.sin(tiltZ) + y * Math.cos(tiltZ);
      pts.push([x2, y2, z]);
    }
    return pts;
  }

  const ringA = makeRing(196, 1.08, 0.35);
  const ringB = makeRing(176, -0.95, -0.45);
  let mx = 0;
  let my = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.55;
      my = (e.clientY / window.innerHeight - 0.5) * 0.55;
    },
    { passive: true }
  );

  function rotatePoint([x, y, z], ax, ay) {
    const cy1 = Math.cos(ay);
    const sy1 = Math.sin(ay);
    const x1 = x * cy1 + z * sy1;
    const z1 = -x * sy1 + z * cy1;
    const cx1 = Math.cos(ax);
    const sx1 = Math.sin(ax);
    const y2 = y * cx1 - z1 * sx1;
    const z2 = y * sx1 + z1 * cx1;
    const scale = 520 / (520 + z2);
    return [cx + x1 * scale, cy + y2 * scale, z2];
  }

  let angle = 0;
  const render = () => {
    if (!reduced) requestAnimationFrame(render);
    if (document.hidden) return;

    angle += 0.008;
    ctx.clearRect(0, 0, size, size);

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const teal = isLight ? 'rgba(15, 118, 110,' : 'rgba(45, 212, 191,';
    const cyan = isLight ? 'rgba(2, 132, 199,' : 'rgba(56, 189, 248,';

    // Draw outer geodesic wireframe sphere
    const radius = 162;
    const projVerts = rawVerts.map((v) =>
      rotatePoint([v[0] * radius, v[1] * radius, v[2] * radius], angle * 0.5 + my, angle * 0.8 + mx)
    );

    ctx.lineWidth = 1.3;
    edges.forEach(([i, j]) => {
      const a = projVerts[i];
      const b = projVerts[j];
      const depthAlpha = Math.max(0.12, Math.min(0.65, 0.42 - (a[2] + b[2]) / 900));
      ctx.strokeStyle = `${teal} ${depthAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    });

    // Draw dual tilted orbital rings
    [
      { pts: ringA, ax: angle * 0.35 + my, ay: angle * 0.65 + mx, color: teal },
      { pts: ringB, ax: -angle * 0.45 + my, ay: angle * 0.5 + mx, color: cyan }
    ].forEach((ring, idx) => {
      const projected = ring.pts.map((p) => rotatePoint(p, ring.ax, ring.ay));
      ctx.lineWidth = 1.6;
      for (let i = 0; i < projected.length; i += 1) {
        const a = projected[i];
        const b = projected[(i + 1) % projected.length];
        const alpha = Math.max(0.14, Math.min(0.75, 0.45 - (a[2] + b[2]) / 800));
        ctx.strokeStyle = `${ring.color} ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      // Glowing orbital satellite dot
      const satIndex = Math.floor(((angle * (idx === 0 ? 18 : 24)) % projected.length + projected.length) % projected.length);
      const sat = projected[satIndex];
      ctx.fillStyle = `${ring.color} 0.95)`;
      ctx.beginPath();
      ctx.arc(sat[0], sat[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  render();
}

/* 3. Three.js Interactive 3D Gyroscope & Polyhedron Cage around Portrait */
async function initHero3DModel() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    initSoftware3DOrbit(canvas);
    return;
  }

  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    const size = 440;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 6.2;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);

    // Outer Geodesic Wireframe Cage
    const cageGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    scene.add(cage);

    // Dual Tilted Glowing Gyroscope Torus Rings
    const torusGeoA = new THREE.TorusGeometry(2.42, 0.025, 16, 100);
    const torusMatA = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.72
    });
    const ringA = new THREE.Mesh(torusGeoA, torusMatA);
    ringA.rotation.set(1.05, 0.35, 0);
    scene.add(ringA);

    const torusGeoB = new THREE.TorusGeometry(2.26, 0.022, 16, 100);
    const torusMatB = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65
    });
    const ringB = new THREE.Mesh(torusGeoB, torusMatB);
    ringB.rotation.set(-0.95, -0.45, 0);
    scene.add(ringB);

    // Orbiting Glowing Tech Satellites
    const satGeo = new THREE.OctahedronGeometry(0.14, 0);
    const satMatA = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
    const satMatB = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
    const satA = new THREE.Mesh(satGeo, satMatA);
    const satB = new THREE.Mesh(satGeo, satMatB);
    ringA.add(satA);
    ringB.add(satB);

    const syncTheme = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      cageMat.color.setHex(isLight ? 0x0f766e : 0x2dd4bf);
      cageMat.opacity = isLight ? 0.22 : 0.28;
      torusMatA.color.setHex(isLight ? 0x0f766e : 0x2dd4bf);
      torusMatB.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
    };
    syncTheme();
    new MutationObserver(syncTheme).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    let mx = 0;
    let my = 0;
    window.addEventListener(
      'pointermove',
      (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 0.7;
        my = (e.clientY / window.innerHeight - 0.5) * 0.7;
      },
      { passive: true }
    );

    let visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      }).observe(canvas);
    }

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      if (!visible || document.hidden) return;

      const t = clock.getElapsedTime();
      cage.rotation.x = t * 0.14 + my * 0.45;
      cage.rotation.y = t * 0.22 + mx * 0.55;

      ringA.rotation.z = t * 0.32;
      ringA.rotation.x = 1.05 + my * 0.25;
      satA.position.set(Math.cos(t * 1.4) * 2.42, Math.sin(t * 1.4) * 2.42, 0);
      satA.rotation.y = t * 2;

      ringB.rotation.z = -t * 0.26;
      ringB.rotation.y = -0.45 + mx * 0.35;
      satB.position.set(Math.cos(-t * 1.1) * 2.26, Math.sin(-t * 1.1) * 2.26, 0);
      satB.rotation.x = t * 2;

      renderer.render(scene, camera);
    };
    animate();
  } catch {
    initSoftware3DOrbit(canvas);
  }
}

export function initHeroEffects() {
  initTypewriter();
  initBackgroundConstellation();
  initHero3DModel();
}
