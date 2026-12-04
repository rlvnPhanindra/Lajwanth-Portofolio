/* ==========================================================================
   Crisp Tactile Click Sound Synthesizer (Web Audio API — Clicks Only)
   Zero background music or external audio files; subtle percussive click SFX.
   ========================================================================== */

let audioCtx = null;
let noiseBuffer = null;
let soundEnabled = true;

function ensureContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
    // Pre-generate 25ms filtered noise buffer for natural tactile snap
    const length = Math.floor(audioCtx.sampleRate * 0.025);
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.28));
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playClickSound() {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !noiseBuffer) return;

  const now = ctx.currentTime;

  // 1. Snappy filtered noise transient (crisp mechanical click)
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400, now);
  filter.Q.setValueAtTime(1.4, now);

  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.24, now);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  noiseSrc.connect(filter);
  filter.connect(clickGain);
  clickGain.connect(ctx.destination);
  noiseSrc.start(now);

  // 2. Subtle soft low-end tactile body (18ms percussive tap)
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'sine';
  bodyOsc.frequency.setValueAtTime(220, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(75, now + 0.018);

  bodyGain.gain.setValueAtTime(0.14, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

  bodyOsc.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.022);
}

function updateAudioButtonUI() {
  const btn = document.getElementById('audio-toggle');
  const onIcon = document.getElementById('audio-icon-on');
  const offIcon = document.getElementById('audio-icon-off');
  if (!btn) return;

  btn.setAttribute('aria-pressed', String(soundEnabled));
  btn.setAttribute('aria-label', soundEnabled ? 'Mute click sound effects' : 'Enable click sound effects');
  btn.setAttribute('title', soundEnabled ? 'Click Sounds: On (Click to mute)' : 'Click Sounds: Off (Click to enable)');
  btn.classList.toggle('is-playing', soundEnabled);
  if (onIcon && offIcon) {
    onIcon.style.display = soundEnabled ? 'block' : 'none';
    offIcon.style.display = soundEnabled ? 'none' : 'block';
  }
}

export function initSoundEngine() {
  try {
    const saved = localStorage.getItem('portfolio_audio_enabled');
    if (saved === 'false') {
      soundEnabled = false;
    }
  } catch {
    // ignore storage restriction
  }

  updateAudioButtonUI();

  const toggleBtn = document.getElementById('audio-toggle');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      soundEnabled = !soundEnabled;
      try {
        localStorage.setItem('portfolio_audio_enabled', String(soundEnabled));
      } catch {
        // ignore
      }
      if (soundEnabled) {
        playClickSound();
      }
      updateAudioButtonUI();
    });
  }

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!soundEnabled) return;
      const target = e.target.closest(
        'button, a, .filter-pill, .social-chip, .tag, .card--interactive, input, textarea, select'
      );
      if (!target || target.id === 'audio-toggle') return;
      playClickSound();
    },
    { passive: true }
  );
}
