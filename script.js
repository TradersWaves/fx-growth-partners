
// ============================================
// FX GROWTH PARTNERS — MAIN WEBSITE SCRIPT
// ============================================


// 1. ORBITING SOCIAL PLATFORM ANIMATION

const nodes = [...document.querySelectorAll('.orbit-node')];
const stage = document.querySelector('.orbit-stage');

let angle = -90;
let last = 0;

function placeOrbit(time) {
  if (stage && time - last > 32) {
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
        `translate(-50%, -50%) scale(${0.88 + (Math.sin(a) + 1) * 0.07})`;

      node.style.zIndex =
        String(Math.round((Math.sin(a) + 1) * 10) + 2);

      node.style.opacity =
        String(0.78 + (Math.sin(a) + 1) * 0.11);
    });

    last = time;
  }

  requestAnimationFrame(placeOrbit);
}

requestAnimationFrame(placeOrbit);


// 2. RUNNING TRADER CROWD ANIMATION
// 3,000 individual figures run from "place to be"
// towards the central FX Growth Engine.
// Everything is drawn on Canvas. No external images,
// GIFs, videos or animation libraries are required.

(() => {
  const hero = document.querySelector('.hero');

  const source = hero?.querySelector('h1 .gradient-text');
  const destination = hero?.querySelector('.orbit-core');

  if (!hero || !source || !destination) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const canvas = document.createElement('canvas');

  canvas.className = 'crowd-flow-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  hero.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });

  if (!ctx) {
    canvas.remove();
    return;
  }

  const people = [];

  const COUNT = 3000;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let lastFrame = 0;

  let sourcePoint = { x: 0, y: 0 };
  let targetPoint = { x: 0, y: 0 };

  let visible = true;
  let lastPulse = 0;

  const random = (min, max) =>
    min + Math.random() * (max - min);


  // Resize the animation to fit the hero section.

  function resize() {
    const rect = hero.getBoundingClientRect();

    width = rect.width;
    height = rect.height;

    dpr = Math.min(window.devicePixelRatio || 1, 1.35);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const a = source.getBoundingClientRect();
    const b = destination.getBoundingClientRect();
    const h = hero.getBoundingClientRect();

    sourcePoint = {
      x: a.left + a.width * 0.5 - h.left,
      y: a.top + a.height * 0.55 - h.top
    };

    targetPoint = {
      x: b.left + b.width * 0.5 - h.left,
      y: b.top + b.height * 0.5 - h.top
    };
  }


  // Give every person slightly different characteristics.

  function makePerson(index) {
    return {
      p: random(0, 1),

      speed: random(0.055, 0.105),

      phase: random(0, Math.PI * 2),

      stride: random(0.72, 1.28),

      scale: random(0.72, 1.18),

      lean: random(-0.18, 0.18),

      lane: random(-1, 1),

      sway: random(5, 28),

      hue: random(190, 204),

      alpha: random(0.30, 0.76),

      index
    };
  }


  // Create all 3,000 runners.

  for (let i = 0; i < COUNT; i++) {
    people.push(makePerson(i));
  }


  // Curved paths give the crowd a natural flowing movement.

  function pointOnRoute(p, lane) {
    const sx = sourcePoint.x;
    const sy = sourcePoint.y;

    const tx = targetPoint.x;
    const ty = targetPoint.y;

    const dx = tx - sx;
    const dy = ty - sy;

    const bend =
      lane * Math.min(125, Math.max(34, Math.abs(dx) * 0.16));

    const c1x = sx + dx * 0.30;
    const c1y = sy + dy * 0.12 + bend;

    const c2x = sx + dx * 0.72;
    const c2y = ty - dy * 0.16 - bend * 0.55;

    const u = 1 - p;

    const x =
      u * u * u * sx +
      3 * u * u * p * c1x +
      3 * u * p * p * c2x +
      p * p * p * tx;

    const y =
      u * u * u * sy +
      3 * u * u * p * c1y +
      3 * u * p * p * c2y +
      p * p * p * ty;

    const txv =
      3 * u * u * (c1x - sx) +
      6 * u * p * (c2x - c1x) +
      3 * p * p * (tx - c2x);

    const tyv =
      3 * u * u * (c1y - sy) +
      6 * u * p * (c2y - c1y) +
      3 * p * p * (ty - c2y);

    return {
      x,
      y,
      angle: Math.atan2(tyv, txv)
    };
  }


  // Draw one animated stick figure.

  function drawPerson(person, now, dt) {
    person.p += person.speed * dt;

    // When a runner reaches the FX Growth Engine,
    // send them back towards the headline.

    if (person.p >= 1) {
      person.p = 0;

      person.lane = random(-1, 1);
      person.speed = random(0.055, 0.105);
      person.phase = random(0, Math.PI * 2);

      // Subtle central circle pulse.

      if (now - lastPulse > 95) {
        destination.classList.remove('crowd-arrival');

        void destination.offsetWidth;

        destination.classList.add('crowd-arrival');

        lastPulse = now;
      }
    }

    const pos = pointOnRoute(person.p, person.lane);

    const stride = Math.sin(
      now * 0.010 * person.stride + person.phase
    );

    const bounce =
      Math.abs(
        Math.cos(now * 0.010 * person.stride + person.phase)
      ) * 0.8;

    const size =
      person.scale * (2.9 + Math.min(width, 1200) * 0.0015);

    const angle = pos.angle + person.lean;

    const px = -Math.sin(angle);
    const py = Math.cos(angle);

    const x =
      pos.x + px * person.lane * person.sway * 0.12;

    const y =
      pos.y + py * person.lane * person.sway * 0.12 - bounce;

    const headY = -size * 1.48;
    const shoulderY = -size * 0.82;
    const hipY = 0;

    const armSwing = stride * size * 0.62;
    const legSwing = stride * size * 0.82;

    const alpha =
      person.alpha * (0.62 + 0.38 * Math.sin(person.p * Math.PI));

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle =
      `hsla(${person.hue}, 95%, 72%, ${alpha})`;

    ctx.fillStyle =
      `hsla(${person.hue}, 100%, 78%, ${alpha})`;

    ctx.lineWidth = Math.max(0.65, size * 0.19);

    ctx.shadowColor = 'rgba(42, 177, 255, .48)';
    ctx.shadowBlur = size * 0.8;


    // Head

    ctx.beginPath();

    ctx.arc(
      0,
      headY,
      size * 0.27,
      0,
      Math.PI * 2
    );

    ctx.fill();


    // Torso, arms and legs.

    ctx.beginPath();

    // Body

    ctx.moveTo(0, shoulderY);

    ctx.lineTo(
      person.lean * size,
      hipY
    );


    // Left arm

    ctx.moveTo(0, shoulderY + size * 0.12);

    ctx.lineTo(
      -armSwing * 0.72,
      shoulderY + size * 0.64
    );


    // Right arm

    ctx.moveTo(0, shoulderY + size * 0.12);

    ctx.lineTo(
      armSwing * 0.72,
      shoulderY + size * 0.64
    );


    // Left leg

    ctx.moveTo(
      person.lean * size,
      hipY
    );

    ctx.lineTo(
      -legSwing * 0.68,
      size * (0.78 + Math.max(0, stride) * 0.16)
    );


    // Right leg

    ctx.moveTo(
      person.lean * size,
      hipY
    );

    ctx.lineTo(
      legSwing * 0.68,
      size * (0.78 + Math.max(0, -stride) * 0.16)
    );

    ctx.stroke();

    ctx.restore();
  }


  // Main animation loop.
  // Capped at approximately 30 FPS.

  function frame(now) {
    if (!visible || document.hidden) {
      requestAnimationFrame(frame);
      return;
    }

    if (now - lastFrame < 33) {
      requestAnimationFrame(frame);
      return;
    }

    const dt = Math.min(
      (now - (lastFrame || now)) / 1000,
      0.05
    );

    lastFrame = now;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < COUNT; i++) {
      drawPerson(people[i], now, dt);
    }

    requestAnimationFrame(frame);
  }


  // Initialise and handle screen resizing.

  resize();

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(hero);
  } else {
    window.addEventListener('resize', resize, { passive: true });
  }

  document.addEventListener('visibilitychange', () => {
    lastFrame = 0;
  });


  // Pause drawing when the hero is outside the viewport.

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;

      if (visible) {
        resize();
        lastFrame = 0;
      }
    }, { threshold: 0.02 }).observe(hero);
  }

  requestAnimationFrame(frame);

})();


// 3. ANIMATE THE SOCIAL PLATFORM COUNTERS

const counters = [
  ...document.querySelectorAll('.counter')
];

const format = n =>
  Math.floor(n).toLocaleString('en-US');


function animateCounter(el) {
  const node = el.closest('.orbit-node');

  if (!node) return;

  const start = Number(node.dataset.start || 1000);
  const end = Number(node.dataset.end || 10000);
  const duration = Number(node.dataset.duration || 6000);

  let began = null;

  function tick(t) {
    if (!began) began = t;

    const p = Math.min((t - began) / duration, 1);

    const eased = 1 - Math.pow(1 - p, 3);

    el.textContent = format(
      start + (end - start) * eased
    );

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


// 4. MOBILE NAVIGATION MENU

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');

toggle?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open');

  toggle.setAttribute('aria-expanded', String(!!open));
});

nav?.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    nav.classList.remove('open');

    toggle?.setAttribute('aria-expanded', 'false');
  })
);


// 5. AUTOMATICALLY UPDATE COPYRIGHT YEAR

const year = document.getElementById('year');

if (year) {
  year.textContent = new Date().getFullYear();
}


// 6. CONTACT FORM CONFIGURATION

const CONTACT_EMAIL = 'jonathannewman15@gmail.com';

document.getElementById('contactForm')?.addEventListener(
  'submit',
  event => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    if (CONTACT_EMAIL.startsWith('REPLACE_')) {
      const note = document.getElementById('formNote');

      if (note) {
        note.textContent =
          'The form layout is ready. Add your business email in script.js before publishing.';
      }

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
  }
);
