
// Orbiting platform cards and looping illustrative audience counters.
const nodes = [...document.querySelectorAll('.orbit-node')];
const stage = document.querySelector('.orbit-stage');
let angle = -90;
let last = 0;

function placeOrbit(time) {
  if (!stage) return;

  if (time - last > 32) {
    angle += 0.23;

    const rx = stage.clientWidth * 0.365;
    const ry = stage.clientHeight * (
      window.innerWidth < 700 ? 0.285 : 0.30
    );

    nodes.forEach((node, i) => {
      const a = (angle + i * 90) * Math.PI / 180;
      const x = Math.cos(a) * rx;
      const y = Math.sin(a) * ry;

      node.style.left = `calc(50% + ${x}px)`;
      node.style.top = `calc(49% + ${y}px)`;

      node.style.transform =
        `translate(-50%, -50%) scale(${0.88 + (Math.sin(a)+1)*0.07})`;

      node.style.zIndex =
        String(Math.round((Math.sin(a)+1)*10)+2);

      node.style.opacity =
        String(0.78 + (Math.sin(a)+1)*0.11);
    });

    last = time;
  }

  requestAnimationFrame(placeOrbit);
}

requestAnimationFrame(placeOrbit);

// Animate the illustrative audience counters.
const counters = [...document.querySelectorAll('.counter')];

const format = n => Math.floor(n).toLocaleString('en-US');

function animateCounter(el) {
  const node = el.closest('.orbit-node');

  const start = Number(node.dataset.start || 1000);
  const end = Number(node.dataset.end || 10000);
  const duration = Number(node.dataset.duration || 6000);

  let began = null;

  function tick(t) {
    if (!began) began = t;

    const p = Math.min((t - began) / duration, 1);
    const eased = 1 - Math.pow(1-p, 3);

    el.textContent = format(start + (end-start)*eased);

    if (p < 1) {
      requestAnimationFrame(tick);
    } else {
      setTimeout(() => {
        el.textContent = format(start);
        animateCounter(el);
      }, 900);
    }
  }

  requestAnimationFrame(tick);
}

counters.forEach(animateCounter);

// Mobile navigation menu.
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');

toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});

nav?.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  })
);

// Automatically update the copyright year.
document.getElementById('year').textContent =
  new Date().getFullYear();

// Contact form configuration.
const CONTACT_EMAIL = 'REPLACE_WITH_YOUR_BUSINESS_EMAIL';

document.getElementById('contactForm')?.addEventListener('submit', event => {
  event.preventDefault();

  const form = event.currentTarget;

  if (!form.reportValidity()) return;

  if (CONTACT_EMAIL.startsWith('REPLACE_')) {
    document.getElementById('formNote').textContent =
      'The form layout is ready. Add your business email in script.js (CONTACT_EMAIL) before publishing so enquiries can be delivered.';
    return;
  }

  const data = new FormData(form);

  const subject = encodeURIComponent(
    `Website enquiry from ${data.get('name')}`
  );

  const body = encodeURIComponent(
    `Name: ${data.get('name')}
Email: ${data.get('email')}
Company: ${data.get('company')}
Interested in: ${data.get('interest')}

Goals:
${data.get('message')}`
  );

  window.location.href =
    `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
});
