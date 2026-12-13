document.addEventListener('DOMContentLoaded', () => {
  const entrance = document.querySelector('[data-entrance]');
  const canvas = document.querySelector('[data-splash-canvas]');
  const assembly = document.querySelector('[data-molecule-assembly]');
  const brandSource = document.querySelector('[data-brand-source]');
  const startWrap = document.querySelector('[data-start-wrap]');
  const startButton = document.querySelector('[data-start]');
  const skipButton = document.querySelector('[data-skip]');
  const status = document.querySelector('[data-splash-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  const ANIMATION_DURATION = 2600;
  const START_DELAY = reducedMotion ? 0 : 2600;
  let frameId = 0;
  let startTimer = 0;
  let startTime = 0;
  let particles = [];
  let pointer = {
    x: -9999,
    y: -9999,
    active: false,
    pressed: false,
    pressStart: 0
  };
  let cleaned = false;

  const easeOut = (value) => 1 - Math.pow(1 - value, 3);

  const createTargets = () => {
    const rect = assembly.getBoundingClientRect();
    const centerX = rect.left + rect.width * .5;
    const centerY = rect.top + rect.height * .5;
    const oxygen = assembly.querySelector('.atom-oxygen').getBoundingClientRect();
    const h1 = assembly.querySelector('.atom-h1').getBoundingClientRect();
    const h2 = assembly.querySelector('.atom-h2').getBoundingClientRect();
    const nodes = [
      oxygen,
      h1,
      h2
    ].map((node) => ({
      x: node.left + node.width * .5,
      y: node.top + node.height * .5
    }));
    const targets = [];
    nodes.forEach((node, nodeIndex) => {
      const radius = nodeIndex === 0 ? 52 : 30;
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 10) {
        targets.push({
          x: node.x + Math.cos(angle) * radius,
          y: node.y + Math.sin(angle) * radius
        });
      }
    });
    for (let index = 0; index < 70; index += 1) {
      const angle = index * 2.399;
      const radius = 72 + (index % 7) * 12;
      targets.push({
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius
      });
    }
    return targets;
  };

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);

    const targets = createTargets();
    const sourceRect = brandSource.getBoundingClientRect();
    const sourceX = sourceRect.left + sourceRect.width * .5;
    const sourceY = sourceRect.top + sourceRect.height * .5;
    const density = width < 620 ? 115 : width < 900 ? 170 : 250;
    particles = Array.from({ length: density }, (_, index) => {
      const target = targets[Math.floor(index * targets.length / density)] || targets[0];
      const angle = Math.random() * Math.PI * 2;
      const radius = 16 + Math.random() * 58;
      return {
        x: sourceX + Math.cos(angle) * radius,
        y: sourceY + Math.sin(angle) * radius,
        targetX: target.x,
        targetY: target.y,
        delay: index * 2.8,
        size: 1.6 + Math.random() * 2.4,
        color: index % 4 === 0 ? '#3b84b6' : '#49aa80'
      };
    });
  };

  const draw = (now) => {
    const context = canvas.getContext('2d');
    const width = window.innerWidth;
    const height = window.innerHeight;
    context.clearRect(0, 0, width, height);
    const elapsed = now - startTime;

    particles.forEach((particle) => {
      const local = Math.max(0, elapsed - particle.delay);
      const progress = Math.min(1, local / (ANIMATION_DURATION - particle.delay));
      const eased = easeOut(progress);
      let x = particle.x + (particle.targetX - particle.x) * eased;
      let y = particle.y + (particle.targetY - particle.y) * eased;

      if (pointer.active) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 82 && distance > 0) {
          const force = (82 - distance) / 82;
          const pressBoost = pointer.pressed ? 1.8 : 1;
          x += (dx / distance) * force * 22 * pressBoost;
          y += (dy / distance) * force * 22 * pressBoost;
        }
      }

      context.beginPath();
      context.fillStyle = particle.color;
      context.globalAlpha = .24 + progress * .76;
      context.arc(x, y, particle.size, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;

    if (pointer.pressed) {
      const pressAge = elapsed - pointer.pressStart;
      const rippleRadius = 18 + pressAge * .08;
      context.beginPath();
      context.strokeStyle = '#49aa80';
      context.globalAlpha = Math.max(0, .42 - pressAge / 1200);
      context.lineWidth = 1.5;
      context.arc(pointer.x, pointer.y, rippleRadius, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }

    frameId = window.requestAnimationFrame(draw);
  };

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(startTimer);
    canvas.remove();
    entrance.style.pointerEvents = 'none';
  };

  const goToHome = () => {
    if (entrance.classList.contains('is-leaving')) return;
    cleanup();
    entrance.classList.add('is-leaving');
    window.setTimeout(() => {
      entrance.remove();
      window.location.href = 'home';
    }, reducedMotion ? 0 : 320);
  };

  const updatePointer = (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    const x = (event.clientX / window.innerWidth - .5) * 7;
    const y = (event.clientY / window.innerHeight - .5) * 7;
    assembly.style.setProperty('--assembly-x', `${x}px`);
    assembly.style.setProperty('--assembly-y', `${y}px`);
  };

  const pressPointer = (event) => {
    if (reducedMotion) return;
    updatePointer(event);
    pointer.pressed = true;
    pointer.pressStart = performance.now() - startTime;
    assembly.classList.add('is-pressed');
  };

  const releasePointer = () => {
    pointer.pressed = false;
    pointer.active = false;
    assembly.classList.remove('is-pressed');
  };

  const stopPointer = () => {
    pointer.active = false;
    pointer.pressed = false;
    assembly.style.setProperty('--assembly-x', '0px');
    assembly.style.setProperty('--assembly-y', '0px');
    assembly.classList.remove('is-pressed');
  };

  resizeCanvas();
  startTime = performance.now();
  entrance.classList.toggle('is-desktop', hasFinePointer);

  if (reducedMotion) {
    canvas.remove();
  } else {
    frameId = window.requestAnimationFrame(draw);
  }

  startTimer = window.setTimeout(() => {
    startWrap.classList.add('visible');
    startButton.removeAttribute('tabindex');
    startButton.setAttribute('aria-disabled', 'false');
    status.textContent = 'التركيب مكتمل — جاهز للبدء';
  }, START_DELAY);

  startButton.addEventListener('click', (event) => {
    event.preventDefault();
    goToHome();
  });

  skipButton.addEventListener('click', (event) => {
    event.preventDefault();
    goToHome();
  });

  if (!reducedMotion) {
    entrance.addEventListener('pointerdown', pressPointer, { passive: true });
    entrance.addEventListener('pointermove', updatePointer, { passive: true });
    entrance.addEventListener('pointerup', releasePointer);
    entrance.addEventListener('pointerleave', stopPointer);
    entrance.addEventListener('pointercancel', stopPointer);

  }
  window.addEventListener('resize', resizeCanvas, { passive: true });
});
