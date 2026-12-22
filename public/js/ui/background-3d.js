/* ==========================================================================
   Ambient 3D Field Backdrop:
   1. Smooth Topographic Contour / Terrain GLSL Shader (reacts lightly to scroll)
   2. Structured Latent-Space Point Cloud (5 anisotropic Gaussian manifolds
      with delicate intra-cluster topology filaments)
   3. Wide-Field Drifting Starfield / Particle Field (inspired by Stars.tsx)
   4. Zero-dependency 2D Canvas fallback preserving the same three layers
   5. Live Dark/Light Theme synchronization & mobile-safe GPU budget
   ========================================================================== */

function getThemeColors() {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    isLight,
    lowHex: isLight ? 0x4f46e5 : 0x6366f1,   // Indigo troughs
    midHex: isLight ? 0x0284c7 : 0x38bdf8,   // Cyan mid-slopes
    highHex: isLight ? 0x0f766e : 0x2dd4bf,  // Teal ridges
    starHex: isLight ? 0x334155 : 0xe2e8f0,  // Soft neutral stars
    lineHex: isLight ? 0x0f766e : 0x38bdf8,
    terrainOpacity: isLight ? 0.56 : 0.78,
    cloudOpacity: isLight ? 0.58 : 0.85,
    starOpacity: isLight ? 0.42 : 0.72,
    lineOpacity: isLight ? 0.08 : 0.085
  };
}

function gaussianRandom() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/* --------------------------------------------------------------------------
   Zero-Dependency 2D Contour + Latent-Space Fallback (if CDN/WebGL fails)
   -------------------------------------------------------------------------- */
function initContourFallback2D(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isMobile = window.innerWidth < 768;
  let width = 0;
  let height = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Latent clusters (normalized screen coords + Gaussian spread)
  const clusterDefs = [
    { cx: 0.16, cy: 0.28, sx: 0.075, sy: 0.055, hue: 'teal' },
    { cx: 0.83, cy: 0.24, sx: 0.085, sy: 0.06, hue: 'cyan' },
    { cx: 0.24, cy: 0.72, sx: 0.07, sy: 0.05, hue: 'indigo' },
    { cx: 0.79, cy: 0.66, sx: 0.08, sy: 0.055, hue: 'teal' }
  ];

  const cloudPts = [];
  const perCluster = isMobile ? 28 : 54;
  clusterDefs.forEach((c) => {
    for (let i = 0; i < perCluster; i += 1) {
      cloudPts.push({
        x: c.cx + gaussianRandom() * c.sx,
        y: c.cy + gaussianRandom() * c.sy,
        phase: Math.random() * Math.PI * 2,
        r: Math.random() * 1.4 + 0.9,
        hue: c.hue
      });
    }
  });

  const starCount = isMobile ? 65 : 140;
  const stars = Array.from({ length: starCount }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.2 + 0.4,
    speed: Math.random() * 0.00018 + 0.00005,
    hue: Math.random() > 0.65 ? 'teal' : Math.random() > 0.4 ? 'cyan' : 'star'
  }));

  let scrollNorm = 0;
  let smoothScroll = 0;
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener(
    'scroll',
    () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = window.scrollY / maxS;
    },
    { passive: true }
  );

  if (!isMobile) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  let t = 0;
  const render = () => {
    requestAnimationFrame(render);
    if (document.hidden) return;
    t += 0.008;
    smoothScroll += (scrollNorm - smoothScroll) * 0.06;

    const pal = getThemeColors();
    const alphaScale = pal.isLight ? 0.55 : 1;
    ctx.clearRect(0, 0, width, height);

    const pick = (hue, a) => {
      const al = (a * alphaScale).toFixed(3);
      if (hue === 'teal') return pal.isLight ? `rgba(15,118,110,${al})` : `rgba(45,212,191,${al})`;
      if (hue === 'cyan') return pal.isLight ? `rgba(2,132,199,${al})` : `rgba(56,189,248,${al})`;
      if (hue === 'indigo') return pal.isLight ? `rgba(79,70,229,${al})` : `rgba(129,140,248,${al})`;
      return pal.isLight ? `rgba(51,65,85,${al})` : `rgba(226,232,240,${al})`;
    };

    // 1. Smooth layered topographic contour bands across lower horizon
    const rows = isMobile ? 12 : 18;
    const baseStart = height * 0.44 - smoothScroll * 65;
    for (let r = 0; r < rows; r += 1) {
      const prog = r / (rows - 1);
      const yBase = baseStart + prog * height * 0.62;
      const major = r % 4 === 0;
      const hue = prog < 0.35 ? 'indigo' : prog < 0.72 ? 'cyan' : 'teal';
      ctx.strokeStyle = pick(hue, major ? 0.24 : 0.11);
      ctx.lineWidth = major ? 1.35 : 0.9;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const nx = x / width;
        const y =
          yBase +
          Math.sin(nx * 5.2 + t * 1.1 + r * 0.32 + smoothScroll * 2.2) * (18 + prog * 18) +
          Math.cos(nx * 10.4 - t * 0.7 + r * 0.24) * 9 +
          mouseY * 8 * (prog - 0.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 2. Latent-space cluster points
    cloudPts.forEach((p) => {
      const px = (p.x + Math.sin(t + p.phase) * 0.008 - mouseX * 0.012) * width;
      const py = (p.y + Math.cos(t * 0.8 + p.phase) * 0.008 - smoothScroll * 0.08) * height;
      ctx.fillStyle = pick(p.hue, 0.36);
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Drifting starfield
    stars.forEach((s) => {
      s.y = (s.y - s.speed + 1) % 1;
      const sx = s.x * width - mouseX * 6;
      const sy = ((s.y - smoothScroll * 0.14 + 1) % 1) * height;
      ctx.fillStyle = pick(s.hue, 0.34);
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  canvas.classList.add('is-lit');
  render();
}

/* --------------------------------------------------------------------------
   Three.js GLSL Contour/Terrain Shader + Latent-Space Cloud + Particle Field
   -------------------------------------------------------------------------- */
export async function initGlobal3DBackground() {
  const canvas = document.getElementById('global-3d-canvas');
  if (!canvas) return;

  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 2.2, 13.5);

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const initial = getThemeColors();

    // ======================================================================
    // LAYER 1: Smooth Topographic Contour / Terrain Shader
    // ======================================================================
    const terrainUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorLow: { value: new THREE.Color(initial.lowHex) },
      uColorMid: { value: new THREE.Color(initial.midHex) },
      uColorHigh: { value: new THREE.Color(initial.highHex) },
      uOpacity: { value: initial.terrainOpacity },
      uIsLight: { value: initial.isLight ? 1.0 : 0.0 }
    };

    const terrainGeo = new THREE.PlaneGeometry(60, 42, isMobile ? 64 : 144, isMobile ? 44 : 96);
    const terrainMat = new THREE.ShaderMaterial({
      uniforms: terrainUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uMouse;

        varying float vHeight;
        varying float vDist;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float valueNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float amp = 0.52;
          mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            v += amp * valueNoise(p);
            p = rot * p * 1.92 + vec2(11.3, 5.7);
            amp *= 0.48;
          }
          return v;
        }

        void main() {
          vUv = uv;
          vec3 pos = position;

          vec2 samplePos = pos.xy * 0.095;
          samplePos.y -= uScroll * 0.85;
          samplePos.x += uTime * 0.022;
          samplePos += uMouse * 0.14;

          float n = fbm(samplePos);
          float swell = sin(pos.x * 0.16 + uTime * 0.18) * 0.28 + cos(pos.y * 0.15 - uScroll * 2.1) * 0.24;
          float h = (n - 0.45) * 3.1 + swell;

          pos.z += h * 1.25;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          vHeight = h;
          vDist = -mvPosition.z;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorLow;
        uniform vec3 uColorMid;
        uniform vec3 uColorHigh;
        uniform float uOpacity;
        uniform float uIsLight;

        varying float vHeight;
        varying float vDist;
        varying vec2 vUv;

        void main() {
          float freq = 3.85;
          float scaled = vHeight * freq;

          // Distance-scaled anti-aliasing (zero extension warnings in WebGL1/2)
          float aa = clamp(0.036 + vDist * 0.0017, 0.036, 0.11);

          float minorDist = abs(fract(scaled - 0.5) - 0.5);
          float majorDist = abs(fract(scaled * 0.25 - 0.5) - 0.5) * 4.0;

          float minorLine = 1.0 - smoothstep(0.0, aa, minorDist);
          float majorLine = 1.0 - smoothstep(0.0, aa * 1.35, majorDist);

          float hNorm = clamp((vHeight + 1.05) / 2.45, 0.0, 1.0);
          vec3 col = mix(uColorLow, uColorMid, smoothstep(0.05, 0.58, hNorm));
          col = mix(col, uColorHigh, smoothstep(0.50, 0.96, hNorm));

          // Soft ambient surface sheen along ridges
          float fillAlpha = mix(0.045, 0.025, uIsLight) * smoothstep(0.25, 0.95, hNorm);
          float lineAlpha = minorLine * mix(0.32, 0.26, uIsLight) + majorLine * mix(0.62, 0.52, uIsLight);

          // Seamless horizon & perimeter falloff so plane never reveals edges
          float edgeX = smoothstep(0.0, 0.22, vUv.x) * (1.0 - smoothstep(0.78, 1.0, vUv.x));
          float edgeY = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
          float distFade = 1.0 - smoothstep(22.0, 48.0, vDist);
          float mask = edgeX * edgeY * distFade;

          float alpha = (fillAlpha + lineAlpha) * mask * uOpacity;
          if (alpha < 0.005) discard;

          // Lift brightness slightly on major index contours
          vec3 finalCol = mix(col, col * 1.18 + vec3(0.06), majorLine * (1.0 - uIsLight));
          gl_FragColor = vec4(finalCol, alpha);
        }
      `
    });

    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.rotation.x = -Math.PI * 0.43;
    terrain.position.set(0, -3.55, -8.5);
    scene.add(terrain);

    // ======================================================================
    // LAYER 2: Structured Latent-Space Point Cloud + Intra-Cluster Edges
    // ======================================================================
    const cloudGroup = new THREE.Group();
    const clusters = [
      { center: new THREE.Vector3(-7.1, 2.2, -5.0), spread: [1.9, 1.0, 1.2], tilt: [0.3, 0.4, 0.5], colorMix: 0.92 },
      { center: new THREE.Vector3(6.8, 2.4, -6.2), spread: [2.1, 0.95, 1.3], tilt: [-0.25, -0.5, -0.35], colorMix: 0.52 },
      { center: new THREE.Vector3(-4.9, -0.9, -9.2), spread: [1.8, 1.05, 1.15], tilt: [0.15, -0.3, 0.65], colorMix: 0.14 },
      { center: new THREE.Vector3(5.6, -0.5, -4.4), spread: [1.7, 0.85, 1.15], tilt: [-0.35, 0.45, 0.2], colorMix: 0.72 },
      { center: new THREE.Vector3(0.4, 3.8, -11.4), spread: [2.4, 0.85, 1.3], tilt: [0.2, 0.1, -0.25], colorMix: 0.36 }
    ];

    const ptsPerCluster = isMobile ? 90 : 210;
    const totalCloud = clusters.length * ptsPerCluster;
    const cloudPositions = new Float32Array(totalCloud * 3);
    const cloudScales = new Float32Array(totalCloud);
    const cloudColorMix = new Float32Array(totalCloud);
    const cloudPhases = new Float32Array(totalCloud);
    const lineSegPts = [];

    const euler = new THREE.Euler();
    const tmpVec = new THREE.Vector3();
    let ptr = 0;

    clusters.forEach((cl) => {
      euler.set(cl.tilt[0], cl.tilt[1], cl.tilt[2]);
      const localPts = [];

      for (let i = 0; i < ptsPerCluster; i += 1) {
        tmpVec.set(
          gaussianRandom() * cl.spread[0],
          gaussianRandom() * cl.spread[1],
          gaussianRandom() * cl.spread[2]
        );
        tmpVec.applyEuler(euler).add(cl.center);

        cloudPositions[ptr * 3] = tmpVec.x;
        cloudPositions[ptr * 3 + 1] = tmpVec.y;
        cloudPositions[ptr * 3 + 2] = tmpVec.z;
        // Core points slightly larger, outlier embedding points finer
        cloudScales[ptr] = 0.55 + Math.random() * 1.15;
        cloudColorMix[ptr] = Math.min(1, Math.max(0, cl.colorMix + (Math.random() - 0.5) * 0.28));
        cloudPhases[ptr] = Math.random() * Math.PI * 2;
        if (i < (isMobile ? 22 : 42)) {
          localPts.push(tmpVec.clone());
        }
        ptr += 1;
      }

      // Sparse hairline neighborhood graph inside each manifold cluster
      const maxLinks = isMobile ? 22 : 52;
      let added = 0;
      const distThreshSq = 1.65 * 1.65;
      for (let a = 0; a < localPts.length && added < maxLinks; a += 1) {
        for (let b = a + 1; b < localPts.length && added < maxLinks; b += 1) {
          if (localPts[a].distanceToSquared(localPts[b]) < distThreshSq) {
            lineSegPts.push(localPts[a].x, localPts[a].y, localPts[a].z);
            lineSegPts.push(localPts[b].x, localPts[b].y, localPts[b].z);
            added += 1;
          }
        }
      }
    });

    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPositions, 3));
    cloudGeo.setAttribute('aScale', new THREE.BufferAttribute(cloudScales, 1));
    cloudGeo.setAttribute('aMix', new THREE.BufferAttribute(cloudColorMix, 1));
    cloudGeo.setAttribute('aPhase', new THREE.BufferAttribute(cloudPhases, 1));

    const cloudUniforms = {
      uTime: { value: 0 },
      uDpr: { value: dpr },
      uColorLow: { value: new THREE.Color(initial.lowHex) },
      uColorMid: { value: new THREE.Color(initial.midHex) },
      uColorHigh: { value: new THREE.Color(initial.highHex) },
      uOpacity: { value: initial.cloudOpacity }
    };

    const cloudMat = new THREE.ShaderMaterial({
      uniforms: cloudUniforms,
      transparent: true,
      depthWrite: false,
      blending: initial.isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aScale;
        attribute float aMix;
        attribute float aPhase;

        uniform float uTime;
        uniform float uDpr;

        varying float vMix;
        varying float vAlpha;

        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.36 + aPhase) * 0.14;
          p.y += cos(uTime * 0.31 + aPhase * 1.17) * 0.14;
          p.z += sin(uTime * 0.27 + aPhase * 0.83) * 0.1;

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          float dist = max(1.0, -mvPosition.z);
          gl_PointSize = clamp((38.0 * aScale * uDpr) / dist, 1.6, 16.0);
          gl_Position = projectionMatrix * mvPosition;

          vMix = aMix;
          vAlpha = smoothstep(32.0, 6.0, dist) * (0.62 + 0.38 * sin(uTime * 0.85 + aPhase));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorLow;
        uniform vec3 uColorMid;
        uniform vec3 uColorHigh;
        uniform float uOpacity;

        varying float vMix;
        varying float vAlpha;

        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = dot(c, c);
          if (d > 0.25) discard;

          float halo = exp(-d * 18.0);
          float core = smoothstep(0.06, 0.0, d);
          float strength = halo * 0.72 + core * 0.55;

          vec3 col = mix(uColorLow, uColorMid, smoothstep(0.0, 0.55, vMix));
          col = mix(col, uColorHigh, smoothstep(0.45, 1.0, vMix));

          gl_FragColor = vec4(col, strength * vAlpha * uOpacity);
        }
      `
    });

    const cloudPoints = new THREE.Points(cloudGeo, cloudMat);
    cloudGroup.add(cloudPoints);

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineSegPts, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: initial.lineHex,
      transparent: true,
      opacity: initial.lineOpacity,
      depthWrite: false
    });
    cloudGroup.add(new THREE.LineSegments(lineGeo, lineMat));
    scene.add(cloudGroup);

    // ======================================================================
    // LAYER 3: Ambient Starfield / Particle Field (Inspired by Stars.tsx)
    // ======================================================================
    const starCount = isMobile ? 420 : 1050;
    const starPos = new Float32Array(starCount * 3);
    const starScale = new Float32Array(starCount);
    const starTint = new Float32Array(starCount);
    const starPhase = new Float32Array(starCount);

    for (let i = 0; i < starCount; i += 1) {
      const r = 10 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.35;
      starPos[i * 3 + 1] = r * Math.cos(phi) * 0.82;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 6.0;
      starScale[i] = 0.45 + Math.random() * 1.0;
      starTint[i] = Math.random();
      starPhase[i] = Math.random() * Math.PI * 2;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('aScale', new THREE.BufferAttribute(starScale, 1));
    starGeo.setAttribute('aTint', new THREE.BufferAttribute(starTint, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));

    const starUniforms = {
      uTime: { value: 0 },
      uDpr: { value: dpr },
      uColorA: { value: new THREE.Color(initial.starHex) },
      uColorB: { value: new THREE.Color(initial.highHex) },
      uColorC: { value: new THREE.Color(initial.midHex) },
      uOpacity: { value: initial.starOpacity }
    };

    const starMat = new THREE.ShaderMaterial({
      uniforms: starUniforms,
      transparent: true,
      depthWrite: false,
      blending: initial.isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aScale;
        attribute float aTint;
        attribute float aPhase;

        uniform float uTime;
        uniform float uDpr;

        varying float vTint;
        varying float vTwinkle;

        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          float dist = max(1.0, -mvPosition.z);
          gl_PointSize = clamp((24.0 * aScale * uDpr) / dist, 1.1, 7.5);
          gl_Position = projectionMatrix * mvPosition;
          vTint = aTint;
          vTwinkle = 0.55 + 0.45 * sin(uTime * 1.1 + aPhase);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;
        uniform float uOpacity;

        varying float vTint;
        varying float vTwinkle;

        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = dot(c, c);
          if (d > 0.25) discard;
          float glow = smoothstep(0.25, 0.0, d);
          vec3 col = vTint > 0.68 ? uColorB : (vTint > 0.36 ? uColorC : uColorA);
          gl_FragColor = vec4(col, glow * glow * vTwinkle * uOpacity);
        }
      `
    });

    const starField = new THREE.Points(starGeo, starMat);
    starField.rotation.z = Math.PI / 5;
    scene.add(starField);

    // ======================================================================
    // Theme Sync (switches blending modes cleanly between Dark and Light!)
    // ======================================================================
    const syncColors = () => {
      const p = getThemeColors();
      terrainUniforms.uColorLow.value.setHex(p.lowHex);
      terrainUniforms.uColorMid.value.setHex(p.midHex);
      terrainUniforms.uColorHigh.value.setHex(p.highHex);
      terrainUniforms.uOpacity.value = p.terrainOpacity;
      terrainUniforms.uIsLight.value = p.isLight ? 1.0 : 0.0;

      cloudUniforms.uColorLow.value.setHex(p.lowHex);
      cloudUniforms.uColorMid.value.setHex(p.midHex);
      cloudUniforms.uColorHigh.value.setHex(p.highHex);
      cloudUniforms.uOpacity.value = p.cloudOpacity;
      const desiredBlend = p.isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      if (cloudMat.blending !== desiredBlend) {
        cloudMat.blending = desiredBlend;
        cloudMat.needsUpdate = true;
      }

      lineMat.color.setHex(p.lineHex);
      lineMat.opacity = p.lineOpacity;

      starUniforms.uColorA.value.setHex(p.starHex);
      starUniforms.uColorB.value.setHex(p.highHex);
      starUniforms.uColorC.value.setHex(p.midHex);
      starUniforms.uOpacity.value = p.starOpacity;
      if (starMat.blending !== desiredBlend) {
        starMat.blending = desiredBlend;
        starMat.needsUpdate = true;
      }
    };

    new MutationObserver(syncColors).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    // ======================================================================
    // Gentle Mouse & Scroll Reactivity
    // ======================================================================
    let targetMX = 0;
    let targetMY = 0;
    let smoothMX = 0;
    let smoothMY = 0;
    let targetScroll = 0;
    let smoothScroll = 0;

    if (!isMobile) {
      window.addEventListener(
        'pointermove',
        (e) => {
          targetMX = (e.clientX / window.innerWidth - 0.5) * 1.4;
          targetMY = (e.clientY / window.innerHeight - 0.5) * 1.0;
        },
        { passive: true }
      );
    }

    const updateScroll = () => {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = window.scrollY / maxS;
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    window.addEventListener(
      'resize',
      () => {
        const nextDpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.75);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(nextDpr);
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        cloudUniforms.uDpr.value = nextDpr;
        starUniforms.uDpr.value = nextDpr;
      },
      { passive: true }
    );

    const clock = new THREE.Clock();
    let lit = false;

    const animate = () => {
      requestAnimationFrame(animate);
      if (document.hidden) return;

      const t = clock.getElapsedTime();
      smoothMX += (targetMX - smoothMX) * 0.04;
      smoothMY += (targetMY - smoothMY) * 0.04;
      smoothScroll += (targetScroll - smoothScroll) * 0.055;

      // Update terrain contour shader uniforms
      terrainUniforms.uTime.value = t;
      terrainUniforms.uScroll.value = smoothScroll;
      terrainUniforms.uMouse.value.set(smoothMX, smoothMY);

      // Update latent-space cloud & drift
      cloudUniforms.uTime.value = t;
      cloudGroup.rotation.y = smoothScroll * 0.34 + smoothMX * 0.08 + Math.sin(t * 0.08) * 0.06;
      cloudGroup.rotation.x = smoothMY * 0.045;
      cloudGroup.position.y = (smoothScroll - 0.5) * 1.8;

      // Slow diagonal drift inspired by Stars.tsx
      starUniforms.uTime.value = t;
      starField.rotation.x = -t * 0.016 - smoothScroll * 0.24;
      starField.rotation.y = -t * 0.012 + smoothMX * 0.05;

      // Subtle breathing camera parallax reacting lightly to scroll
      camera.position.x = smoothMX * 0.65;
      camera.position.y = 2.2 - smoothMY * 0.42 - smoothScroll * 1.35;
      camera.position.z = 13.5 - smoothScroll * 1.6;
      camera.lookAt(0, -0.55 - smoothScroll * 0.6, -8.0);

      renderer.render(scene, camera);

      if (!lit) {
        lit = true;
        canvas.classList.add('is-lit');
      }
    };

    animate();
  } catch {
    initContourFallback2D(canvas);
  }
}
