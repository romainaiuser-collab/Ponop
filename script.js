document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{const target=document.querySelector(link.getAttribute('href'));if(target){e.preventDefault();target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}}));

/* Accessible mobile navigation toggle. */
(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-navigation');
  if (!toggle || !nav) return;
  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
  };
  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu();
    } else {
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Fermer le menu');
    }
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
  });
})();


/* Three-step project qualification modal. */
(() => {
  const dialog = document.getElementById('project-modal');
  const opener = document.querySelector('[data-open-project-modal]');
  const form = document.getElementById('project-qualification-form');
  if (!dialog || !opener || !form) return;

  const steps = [...form.querySelectorAll('.form-step')];
  const progress = document.getElementById('project-progress-bar');
  const stepLabel = document.getElementById('project-step-label');
  const stepName = document.getElementById('project-step-name');
  const feedback = document.getElementById('project-form-feedback');
  const names = ['Votre activité', 'Votre besoin', 'Vos coordonnées'];
  let currentStep = 0;
  let previousFocus = null;

  const showStep = (index) => {
    currentStep = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, i) => {
      const active = i === currentStep;
      step.hidden = !active;
      step.classList.toggle('is-active', active);
    });
    progress.style.width = ((currentStep + 1) / steps.length * 100) + '%';
    stepLabel.textContent = 'Étape ' + (currentStep + 1) + ' sur ' + steps.length;
    stepName.textContent = names[currentStep];
    feedback.textContent = '';
    const first = steps[currentStep].querySelector('select, input:not([type="checkbox"]), textarea, button');
    if (first) first.focus({ preventScroll: true });
    dialog.querySelector('.modal-shell').scrollTop = 0;
  };

  const validateStep = () => {
    const active = steps[currentStep];
    if (currentStep === 1 && !form.querySelector('input[name="tasks"]:checked')) {
      feedback.textContent = 'Sélectionnez au moins une tâche à automatiser.';
      form.querySelector('input[name="tasks"]').focus();
      return false;
    }
    const required = [...active.querySelectorAll('[required]')];
    for (const field of required) {
      if (!field.checkValidity()) {
        field.reportValidity();
        field.focus();
        return false;
      }
    }
    return true;
  };

  const close = () => {
    dialog.close();
    document.body.classList.remove('modal-open');
    if (previousFocus) previousFocus.focus();
  };

  opener.addEventListener('click', () => {
    previousFocus = document.activeElement;
    dialog.showModal();
    document.body.classList.add('modal-open');
    showStep(0);
  });
  dialog.querySelectorAll('[data-close-project-modal]').forEach(button => button.addEventListener('click', close));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('cancel', () => document.body.classList.remove('modal-open'));

  form.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => {
    if (validateStep()) showStep(currentStep + 1);
  }));
  form.querySelectorAll('[data-back]').forEach(button => button.addEventListener('click', () => showStep(currentStep - 1)));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!validateStep()) return;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Envoi en cours…';
    feedback.textContent = '';
    const payload = Object.fromEntries(new FormData(form).entries());
    payload.tasks = [...form.querySelectorAll('input[name="tasks"]:checked')].map(input => input.value);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Submission endpoint unavailable');
      form.innerHTML = '<div class="form-success"><span class="success-icon" aria-hidden="true">✓</span><h3>Merci pour votre demande !</h3><p>Nous allons étudier les informations communiquées et reviendrons vers vous avec une première analyse.</p><button class="modal-next" type="button" data-success-close>Fermer</button></div>';
      form.querySelector('[data-success-close]').addEventListener('click', close);
    } catch (error) {
      feedback.textContent = "Le formulaire n'est pas encore connecté à notre système de réception. Votre demande n'a pas été envoyée ; vous pouvez nous écrire à hello@ponop.io.";
      submit.disabled = false;
      submit.innerHTML = 'Envoyer ma demande <span aria-hidden="true">↗</span>';
    }
  });

  document.addEventListener('keydown', event => {
    if (!dialog.open || event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]')].filter(el => !el.closest('[hidden]'));
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
})();
