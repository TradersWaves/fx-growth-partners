
// ============================================
// FX GROWTH PARTNERS
// Website animations and functionality
// ============================================


// ============================================
// 1. EXISTING ORBIT ANIMATION
// ============================================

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

if (stage) {
  requestAnimationFrame(placeOrbit);
}


// ============================================
// 2. EXISTING AUDIENCE COUNTERS
// ============================================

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
    const eased = 1 - Math.pow(1 - p, 3);

    el.textContent = format(start + (end - start) * eased);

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


// ============================================
// 3. NEW REALISTIC CANDLESTICK CHART
// Lightweight Canvas animation
// ============================================

(function initialiseMarketChart() {

  const canvas = document.getElementById('marketChart');

  if (!canvas) return;

  const ctx = canvas.getContext('2d', {
    alpha: true
  });

  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  const candles = [];

  const candleWidth = 7;
  const candleGap = 9;
  const candleStep = candleWidth + candleGap;

  let lastTime = 0;
  let lastUpdate = 0;

  const interval = 1250;

  let current = null;
  let animationFrame = null;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const random = (min, max) =>
    Math.random() * (max - min) + min;


  // Create a new candle using the previous candle's close.

  function createCandle(open) {

    return {
      open,
      close: open,
      high: open,
      low: open,
      target: open + random(-12, 12),
      progress: 0,
      duration: random(850, 1500)
    };
  }


  // Generate the initial chart history.

  function initialiseCandles() {

    candles.length = 0;

    let price = 100;

    for (let i = 0; i < 75; i++) {

      const open = price;

      const change = random(-13, 13);
      const close = open + change;

      candles.push({
        open,
        close,
        high: Math.max(open, close) + random(2, 8),
        low: Math.min(open, close) - random(2, 8)
      });

      price = close;
    }

    current = createCandle(price);
  }


  // Adjust canvas for desktop, mobile and high-density screens.

  function resizeChart() {

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    width = rect.width;
    height = rect.height;

    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawChart();
  }


  // Move the chart forward by adding a new candle.

  function advanceChart() {

    if (current) {

      current.close = current.target;

      current.high = Math.max(
        current.high,
        current.open,
        current.close
      );

      current.low = Math.min(
        current.low,
        current.open,
        current.close
      );

      candles.push({ ...current });
    }

    while (candles.length > 120) {
      candles.shift();
    }

    current = createCandle(
      current ? current.close : 100
    );

    lastUpdate = performance.now();
  }


  // Draw all candles.

  function drawChart() {

    if (!width || !height) return;

    ctx.clearRect(0, 0, width, height);

    const visibleCount = Math.ceil(width / candleStep) + 3;

    const visible = candles.slice(-visibleCount);

    if (current) {
      visible.push(current);
    }

    const allPrices = [];

    visible.forEach(c => {
      allPrices.push(c.high, c.low, c.open, c.close);
    });

    if (!allPrices.length) return;

    const maxPrice = Math.max(...allPrices);
    const minPrice = Math.min(...allPrices);

    const range = Math.max(maxPrice - minPrice, 1);

    const padding = 7;

    const chartHeight = height - padding * 2;

    const y = price =>
      padding +
      ((maxPrice - price) / range) * chartHeight;


    // Very subtle chart reference lines.

    ctx.strokeStyle = 'rgba(95, 169, 231, 0.055)';
    ctx.lineWidth = 1;

    for (let i = 1; i <= 2; i++) {

      const lineY = (height / 3) * i;

      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(width, lineY);
      ctx.stroke();
    }


    // Draw the historical candles from right to left.

    const total = visible.length;

    visible.forEach((candle, index) => {

      const x = width - (total - index) * candleStep;

      if (x < -candleWidth || x > width) return;

      const rising = candle.close >= candle.open;

      const top = y(Math.max(candle.open, candle.close));
      const bottom = y(Math.min(candle.open, candle.close));

      const bodyHeight = Math.max(bottom - top, 2);

      const wickTop = y(candle.high);
      const wickBottom = y(candle.low);

      const lightBlue = rising
        ? '#48cfff'
        : '#1679d2';

      const darkBlue = rising
        ? '#168acb'
        : '#0756a5';

      // Candle wick.

      ctx.strokeStyle = lightBlue;
      ctx.globalAlpha = 0.88;
      ctx.lineWidth = 1.2;

      ctx.beginPath();
      ctx.moveTo(x + candleWidth / 2, wickTop);
      ctx.lineTo(x + candleWidth / 2, wickBottom);
      ctx.stroke();

      // Candle body.

      const gradient = ctx.createLinearGradient(
        x,
        top,
        x + candleWidth,
        bottom
      );

      gradient.addColorStop(0, lightBlue);
      gradient.addColorStop(1, darkBlue);

      ctx.globalAlpha = 0.95;
      ctx.fillStyle = gradient;

      ctx.fillRect(
        x,
        top,
        candleWidth,
        bodyHeight
      );

      // Soft blue highlight.

      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#b7edff';

      ctx.fillRect(
        x,
        top,
        1.5,
        bodyHeight
      );

      ctx.globalAlpha = 1;
    });

  }


  // Animate the developing candle.

  function animate(time) {

    if (document.hidden) {
      animationFrame = null;
      return;
    }

    if (!lastTime) {
      lastTime = time;
      lastUpdate = time;
    }

    const elapsed = time - lastTime;
    lastTime = time;

    if (!reducedMotion) {

      // Gradually develop the active candle.

      if (current) {

        current.progress += elapsed / current.duration;

        const p = Math.min(current.progress, 1);

        const movement =
          current.target - current.open;

        const naturalWobble =
          Math.sin(time / 160) * 1.1 +
          Math.sin(time / 310) * 0.7;

        const price =
          current.open +
          movement * p +
          naturalWobble * Math.sin(p * Math.PI);

        current.close = price;

        current.high = Math.max(
          current.high,
          price,
          current.open
        );

        current.low = Math.min(
          current.low,
          price,
          current.open
        );
      }

      // Close the candle and create the next one.

      if (time - lastUpdate >= interval) {
        advanceChart();
      }
    }

    drawChart();

    animationFrame = requestAnimationFrame(animate);
  }


  // Start the chart.

  initialiseCandles();
  resizeChart();

  if (reducedMotion) {
    drawChart();
  } else {
    animationFrame = requestAnimationFrame(animate);
  }


  // Responsive resizing.

  const observer = new ResizeObserver(() => {
    resizeChart();
  });

  observer.observe(canvas);


  // Stop unnecessary animation when the tab is hidden.

  document.addEventListener('visibilitychange', () => {

    if (document.hidden) {

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }

    } else if (!reducedMotion && !animationFrame) {

      lastTime = 0;
      animationFrame = requestAnimationFrame(animate);

    }

  });

})();


// ============================================
// 4. MOBILE NAVIGATION
// ============================================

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


// ============================================
// 5. COPYRIGHT YEAR
// ============================================

const yearElement = document.getElementById('year');

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


// ============================================
// 6. CONTACT FORM
// ============================================

const CONTACT_EMAIL = 'jonathannewman15@gmail.com';

document.getElementById('contactForm')?.addEventListener(
  'submit',
  event => {

    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const data = new FormData(form);

    const subject = encodeURIComponent(
      `Website enquiry from ${data.get('name')}`
    );

    const body = encodeURIComponent(
      `Name: ${data.get('name')}
Email: ${data.get('email')}
Company: ${data.get('company')}
Getting started: ${data.get('next_step')}`
    );

    window.location.href =
      `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

  }
);
