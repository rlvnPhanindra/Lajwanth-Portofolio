/* ==========================================================================
   Contact Form Validation & Multi-Channel Delivery (Flask API + Firestore)
   ========================================================================== */

import { submitContactToApi } from '../services/api-service.js';
import { saveContactToFirestore } from '../services/firestore-service.js';
import { isFirebaseConfigured } from '../config/firebase-config.js';
import { PROFILE } from '../config/portfolio-data.js';
import { playClickSound } from './sound-engine.js?v=20261205h';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedbackEl = document.getElementById('contact-feedback');
  const submitBtn = document.getElementById('contact-submit-btn');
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

  if (!form || !feedbackEl || !submitBtn) return;

  function showFeedback(message, isError = false) {
    feedbackEl.textContent = message;
    feedbackEl.className = `form-feedback is-visible ${
      isError ? 'form-feedback--error' : 'form-feedback--success'
    }`;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    feedbackEl.className = 'form-feedback';

    const formData = new FormData(form);
    const websiteHp = String(formData.get('website') || '').trim();
    if (websiteHp) {
      // Silently ignore spam bot submission
      form.reset();
      showFeedback('Thank you! Your message has been received.');
      return;
    }

    const payload = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      subject: String(formData.get('subject') || '').trim(),
      message: String(formData.get('message') || '').trim()
    };

    if (payload.name.length < 2) {
      showFeedback('Please enter your full name (at least 2 characters).', true);
      return;
    }
    if (!EMAIL_RE.test(payload.email)) {
      showFeedback('Please provide a valid email address.', true);
      return;
    }
    if (payload.subject.length < 3) {
      showFeedback('Please include a concise subject.', true);
      return;
    }
    if (payload.message.length < 10) {
      showFeedback('Please write at least 10 characters in your message.', true);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      // 1. Try Flask backend API first
      const apiRes = await submitContactToApi(payload);
      if (apiRes.ok) {
        form.reset();
        playClickSound();
        showFeedback(apiRes.data?.message || 'Message delivered and logged securely. I will respond shortly.');
        return;
      }

      if (apiRes.status >= 400 && apiRes.data?.error) {
        showFeedback(apiRes.data.error, true);
        return;
      }

      // 2. If static hosting without Flask, try Firebase Firestore directly
      if (isFirebaseConfigured()) {
        const fsRes = await saveContactToFirestore(payload);
        if (fsRes.ok) {
          form.reset();
          playClickSound();
          showFeedback('Message saved to Cloud Firestore successfully. Thank you for reaching out!');
          return;
        }
      }

      // 3. Static preview fallback -> offer instant mailto launch
      const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
        `[Portfolio] ${payload.subject}`
      )}&body=${encodeURIComponent(`From: ${payload.name} (${payload.email})\n\n${payload.message}`)}`;
      showFeedback(
        'Live Flask/Firestore backend is offline in static preview mode. Opening your email client as a fallback...'
      );
      window.location.href = mailtoUrl;
    } catch {
      showFeedback('Could not deliver message right now. Please email lajwanthvnpravuri@gmail.com directly.', true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}
