/* ==========================================================================
   Contact Form Validation & Direct WhatsApp / Google Gmail Dispatch
   (Also logs submissions non-blockingly to Flask API / Cloud Firestore)
   ========================================================================== */

import { submitContactToApi } from '../services/api-service.js';
import { saveContactToFirestore } from '../services/firestore-service.js';
import { isFirebaseConfigured } from '../config/firebase-config.js';
import { PROFILE } from '../config/portfolio-data.js?v=20261222f';
import { playClickSound } from './sound-engine.js?v=20261222f';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WHATSAPP_NUMBER = '919392750400';

function logSubmissionInBackground(payload) {
  submitContactToApi(payload)
    .then((apiRes) => {
      if (!apiRes.ok && isFirebaseConfigured()) {
        return saveContactToFirestore(payload);
      }
      return null;
    })
    .catch(() => {
      if (isFirebaseConfigured()) {
        saveContactToFirestore(payload).catch(() => {});
      }
    });
}

export function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedbackEl = document.getElementById('contact-feedback');
  const whatsappBtn = document.getElementById('contact-whatsapp-btn');
  const gmailBtn = document.getElementById('contact-gmail-btn');
  const copyEmailBtn = document.getElementById('copy-email-btn');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        copyEmailBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        window.location.href = `mailto:${PROFILE.email}`;
      }
    });
  }

  if (!form || !feedbackEl) return;

  function showFeedback(message, isError = false, fallbackLink = null) {
    feedbackEl.textContent = '';
    feedbackEl.appendChild(document.createTextNode(message));
    if (fallbackLink && fallbackLink.href && fallbackLink.label) {
      feedbackEl.appendChild(document.createTextNode(' '));
      const a = document.createElement('a');
      a.href = fallbackLink.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = fallbackLink.label;
      a.style.textDecoration = 'underline';
      a.style.fontWeight = '600';
      feedbackEl.appendChild(a);
    }
    feedbackEl.className = `form-feedback is-visible ${
      isError ? 'form-feedback--error' : 'form-feedback--success'
    }`;
  }

  function readAndValidate() {
    feedbackEl.className = 'form-feedback';

    const formData = new FormData(form);
    const websiteHp = String(formData.get('website') || '').trim();
    if (websiteHp) {
      form.reset();
      showFeedback('Thank you! Your message has been received.');
      return null;
    }

    const payload = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      subject: String(formData.get('subject') || '').trim(),
      message: String(formData.get('message') || '').trim()
    };

    if (payload.name.length < 2) {
      showFeedback('Please enter your full name (at least 2 characters).', true);
      return null;
    }
    if (!EMAIL_RE.test(payload.email)) {
      showFeedback('Please provide a valid email address.', true);
      return null;
    }
    if (payload.subject.length < 3) {
      showFeedback('Please include a concise subject.', true);
      return null;
    }
    if (payload.message.length < 10) {
      showFeedback('Please write at least 10 characters in your message.', true);
      return null;
    }

    return payload;
  }

  function dispatchViaWhatsApp() {
    const payload = readAndValidate();
    if (!payload) return;

    const text = [
      `Hi Lajwanth,`,
      ``,
      `*Name:* ${payload.name}`,
      `*Email:* ${payload.email}`,
      `*Subject:* ${payload.subject}`,
      ``,
      payload.message
    ].join('\n');

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    playClickSound();

    // Open synchronously inside the click gesture so popup blockers allow it
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    logSubmissionInBackground(payload);

    showFeedback('Opening WhatsApp to message +91 93927 50400.', false, {
      href: waUrl,
      label: 'Open WhatsApp again ↗'
    });
  }

  function dispatchViaGmail() {
    const payload = readAndValidate();
    if (!payload) return;

    const body = [
      `From: ${payload.name} (${payload.email})`,
      ``,
      payload.message
    ].join('\n');

    const gmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(PROFILE.email)}` +
      `&su=${encodeURIComponent(payload.subject)}` +
      `&body=${encodeURIComponent(body)}`;

    playClickSound();

    // Open synchronously inside the click gesture so popup blockers allow it
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    logSubmissionInBackground(payload);

    showFeedback(`Opening Gmail compose to ${PROFILE.email}.`, false, {
      href: gmailUrl,
      label: 'Open Gmail again ↗'
    });
  }

  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', dispatchViaWhatsApp);
  }

  if (gmailBtn) {
    gmailBtn.addEventListener('click', (event) => {
      event.preventDefault();
      dispatchViaGmail();
    });
  }

  // Pressing Enter submits via Gmail by default
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    dispatchViaGmail();
  });
}
