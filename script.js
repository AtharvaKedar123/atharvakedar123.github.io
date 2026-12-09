// Page ready
window.addEventListener('DOMContentLoaded', () => {
  requestAnimationFrame(() => document.body.classList.add('loaded'));
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Footer year
const year = document.getElementById('current-year');
if (year) year.textContent = new Date().getFullYear();

// Smooth, inertial scrolling (Lenis). Skipped for reduced motion; touch keeps native scrolling.
let lenis = null;
if (!reduceMotion && window.Lenis) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, anchors: { offset: -20 }, autoRaf: true });
}

// Scroll reveal
const revealElements = document.querySelectorAll('.reveal');
revealElements.forEach((el, index) => {
  el.style.setProperty('--reveal-delay', `${Math.min((index % 4) * 55, 165)}ms`);
});
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add('active'));
}

// Cursor light: eases toward the pointer every frame, only on mouse/trackpad
const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow && finePointer && !reduceMotion) {
  let targetX = window.innerWidth * 0.5, targetY = window.innerHeight * 0.35;
  let x = targetX, y = targetY, running = false;

  const step = () => {
    x += (targetX - x) * 0.16;
    y += (targetY - y) * 0.16;
    cursorGlow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    if (Math.abs(targetX - x) > 0.3 || Math.abs(targetY - y) > 0.3) requestAnimationFrame(step);
    else running = false;
  };
  document.addEventListener('pointermove', (e) => {
    targetX = e.clientX; targetY = e.clientY;
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: true });
  document.addEventListener('mouseleave', () => { cursorGlow.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { cursorGlow.style.opacity = '1'; });
  step();
} else if (cursorGlow) {
  cursorGlow.style.display = 'none';
}

// Scroll progress: one rAF per frame, transform only
const navbar = document.querySelector('.navbar');
const progress = document.querySelector('.scroll-progress span');
let maxScroll = 1, scrollTicking = false;
const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
measure();
window.addEventListener('resize', measure, { passive: true });
window.addEventListener('load', measure);

function paintScroll() {
  scrollTicking = false;
  const y = window.scrollY;
  if (progress) progress.style.transform = `scaleX(${Math.min(1, y / maxScroll).toFixed(4)})`;
  if (navbar) navbar.classList.toggle('scrolled', y > 18);
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(paintScroll); }
}, { passive: true });
paintScroll();

// Active nav link, without measuring sections on every scroll
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
const sectionIds = ['about', 'skills', 'experience', 'projects', 'contact'];
if ('IntersectionObserver' in window && navAnchors.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const current = `#${entry.target.id}`;
      navAnchors.forEach((a) => a.classList.toggle('active-link', a.getAttribute('href') === current));
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  sectionIds.forEach((sid) => { const el = document.getElementById(sid); if (el) navObserver.observe(el); });
}

// Typing animation
const typedRole = document.getElementById('typed-role');
const roles = [
  'Spring Boot microservices',
  'Event-driven flows with Kafka',
  'REST APIs with OpenAPI docs',
  'PostgreSQL + Spring Data JPA',
  'Tested, containerised services'
];
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {
  if (!typedRole) return;
  const current = roles[roleIndex];

  if (!deleting) {
    typedRole.textContent = current.slice(0, charIndex++);
    if (charIndex > current.length + 10) deleting = true;
  } else {
    typedRole.textContent = current.slice(0, charIndex--);
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeEffect, deleting ? 42 : 72);
}
if (typedRole) typeEffect();

// Animated statistics
const statCards = document.querySelectorAll('.stat-card');
if ('IntersectionObserver' in window && statCards.length) {
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.animated === 'true') return;
      entry.target.dataset.animated = 'true';

      const value = Number(entry.target.dataset.count || 0);
      const decimals = Number(entry.target.dataset.decimals || 0);
      const suffix = entry.target.dataset.suffix || '';
      const output = entry.target.querySelector('h2');
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = value * eased;
        output.textContent = `${current.toFixed(decimals)}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      statObserver.unobserve(entry.target);
    });
  }, { threshold: 0.45 });

  statCards.forEach((card) => statObserver.observe(card));
}

// Subtle magnetic buttons (rect measured once per hover, not on every move)
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.magnetic').forEach((button) => {
    let rect = null;
    button.addEventListener('mouseenter', () => { rect = button.getBoundingClientRect(); });
    button.addEventListener('mousemove', (e) => {
      if (!rect) rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate3d(${(x * 0.08).toFixed(1)}px, ${(y * 0.12).toFixed(1)}px, 0)`;
    });
    button.addEventListener('mouseleave', () => { rect = null; button.style.transform = ''; });
  });
}

// Project rows use a clean editorial hover rather than 3D tilt.

// Project data (case studies on project.html)
const projects = {
  orders: {
    title: 'Order Management Microservices Platform',
    category: 'Microservices / Event-driven',
    status: 'In progress',
    tech: ['Java 21', 'Spring Boot 3', 'Spring Cloud', 'Kafka', 'PostgreSQL', 'Redis', 'Docker'],
    description: 'An e-commerce order flow split into four Spring Boot microservices. Requests enter through Spring Cloud Gateway, services find each other through Eureka, and the order and inventory services coordinate through Kafka events so a slow service never blocks a customer.',
    facts: [['Services', '4 + gateway'], ['Communication', 'REST + Kafka'], ['Testing', 'JUnit 5, Testcontainers']],
    features: [
      'User, Product, Order and Inventory services behind Spring Cloud Gateway',
      'Eureka service discovery and OpenFeign for synchronous calls',
      'Kafka order flow with idempotent consumers and a dead-letter topic',
      'Spring Security with JWT and role-based access',
      'Resilience4j circuit breaker and retry on calls to Inventory',
      'Redis cache for product catalogue reads',
      'Docker Compose setup and GitHub Actions CI'
    ],
    flow: [
      'Client sends POST /api/v1/orders with a JWT',
      'Gateway validates the token and routes to Order Service',
      'Order Service saves the order as PENDING and publishes order.placed',
      'Inventory Service reserves stock and publishes stock.reserved',
      'Order Service consumes the event and marks the order CONFIRMED'
    ],
    learned: [
      'Kafka can deliver a message twice, so every consumer must be idempotent',
      'A circuit breaker keeps orders flowing when one service is slow',
      'Testcontainers catches database and Kafka issues that mocks hide'
    ],
    github: 'https://github.com/AtharvaKedar123/order-management-microservices'
  },
  incident: {
    title: 'Incident Management REST API',
    category: 'REST API / Spring Data JPA',
    status: 'In progress',
    tech: ['Java 17', 'Spring Boot', 'Spring Data JPA', 'PostgreSQL', 'Flyway', 'Swagger'],
    description: 'A Spring Boot REST service for logging, assigning and resolving cybersecurity incidents. It grows my earlier PostgreSQL incident-tracking schema into a layered API with validation, pagination, migrations and documentation.',
    facts: [['Schema', '5+ tables, normalised'], ['Query speed-up', '~30% with indexes'], ['Docs', 'OpenAPI / Swagger UI']],
    features: [
      'Controller, service and repository layers with DTOs',
      'Paginated, filterable endpoints by severity, status and affected system',
      'Bean Validation and global exception handling with @ControllerAdvice',
      'Flyway-versioned PostgreSQL schema',
      'Scheduled SLA-breach checks with asynchronous email alerts',
      'JUnit 5 and Mockito tests'
    ],
    flow: [
      'Analyst posts a new incident to /api/v1/incidents',
      'Request DTO is validated, then mapped to a JPA entity',
      'Service assigns an owner and saves it in PostgreSQL',
      'A @Scheduled job flags incidents that breach their SLA',
      'An @Async task emails the owner about the breach'
    ],
    learned: [
      'Composite indexes matter more than query rewrites for reporting',
      'One @ControllerAdvice keeps error responses consistent across endpoints',
      'Flyway makes schema changes reviewable like code'
    ],
    github: 'https://github.com/AtharvaKedar123/incident-management-api'
  },
  bot: {
    title: 'Crypto Price Alert Bot',
    category: 'Java / REST Integration',
    tech: ['Java 21', 'Maven', 'REST APIs', 'Telegram Bot API', 'CoinGecko API'],
    description: 'A Java Telegram bot that pulls live Bitcoin prices from the CoinGecko REST API and messages users when the price crosses a target they set.',
    facts: [['Data source', 'CoinGecko REST API'], ['Interface', 'Telegram commands'], ['Build', 'Java 21 + Maven']],
    features: [
      'Live Bitcoin price lookup from the CoinGecko API',
      'Telegram commands to create, list and delete alerts',
      'Periodic price checks that notify users when a target is crossed',
      'Maven project structure on Java 21'
    ],
    flow: [
      'User sends /alert 70000 in Telegram',
      'Bot stores the alert for that chat',
      'A scheduled task polls CoinGecko for the latest price',
      'When the price crosses the target, the bot messages the user'
    ],
    learned: [
      'Handling rate limits and timeouts from a public API',
      'Keeping shared alert state safe across threads'
    ],
    github: 'https://github.com/AtharvaKedar123/Java_Programming_Projects_OOP_Edition/tree/master/Bitcoin%20Project'
  },
  stock: {
    title: 'Real-Time Stock Trading Simulator',
    category: 'Java / OOP',
    tech: ['Java', 'OOP', 'Collections'],
    description: 'A Java stock trading simulator where users buy and sell stocks, track portfolio value and see profit and loss as simulated prices move, built around clean object-oriented design.',
    facts: [['Focus', 'Object-oriented design'], ['Core', 'Order execution'], ['Output', 'Portfolio P&L']],
    features: [
      'Buy and sell order execution',
      'Portfolio value tracking',
      'Profit and loss calculation',
      'Simulated market price movement'
    ],
    flow: [
      'User places a buy or sell order',
      'Engine checks balance or holdings',
      'Trade executes at the current simulated price',
      'Portfolio and P&L update'
    ],
    learned: [
      'Modelling a domain with clear classes and responsibilities',
      'Choosing the right collections for fast lookups'
    ],
    github: 'https://github.com/AtharvaKedar123/Java_Programming_Projects_OOP_Edition/tree/master/Real_Time_Stock_Trading_Simulator_OOP'
  },
  lru: {
    title: 'LRU Cache Implementation (O(1))',
    category: 'Java / Data Structures',
    tech: ['Java', 'HashMap', 'Doubly Linked List'],
    description: 'A Least Recently Used cache built on a HashMap over a doubly linked list, giving O(1) get and put. It is the same eviction idea behind caches like Redis and Caffeine.',
    facts: [['get()', 'O(1)'], ['put()', 'O(1)'], ['Eviction', 'Least recently used']],
    features: [
      'O(1) get and put operations',
      'Least-recently-used eviction when capacity is reached',
      'HashMap for lookup, doubly linked list for recency order'
    ],
    flow: [
      'get(key) finds the node in the HashMap',
      'The node moves to the head of the list',
      'put(key) adds a node at the head',
      'At capacity, the tail node is evicted'
    ],
    learned: [
      'Combining two data structures to get constant time for both operations',
      'Why sentinel head and tail nodes remove edge cases'
    ],
    github: 'https://github.com/AtharvaKedar123/Data_structure_And_Algorithms_With_JAVA/tree/main/LRU%20Cache%20Implementation'
  }
};

const params = new URLSearchParams(window.location.search);
const id = params.get('id');
if (id && projects[id]) {
  const project = projects[id];
  const setText = (selector, text) => { const el = document.getElementById(selector); if (el) el.textContent = text; };
  document.title = `${project.title} | Atharva Kedar`;
  setText('project-title', project.title);
  setText('project-category', project.category);
  setText('project-description', project.description);

  const status = document.getElementById('project-status');
  if (status && project.status) { status.textContent = project.status; status.hidden = false; }

  const github = document.getElementById('github-link');
  if (github) github.href = project.github;

  const fill = (elId, items, tag, build) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = '';
    items.forEach((item) => { const node = document.createElement(tag); build(node, item); el.appendChild(node); });
  };

  fill('tech-stack', project.tech, 'span', (n, t) => { n.textContent = t; });
  fill('features', project.features, 'div', (n, t) => { n.textContent = t; });
  fill('flow', project.flow, 'li', (n, t) => { n.textContent = t; });
  fill('learned', project.learned, 'li', (n, t) => { n.textContent = t; });
  fill('facts', project.facts, 'div', (n, [label, value]) => {
    n.className = 'impact-card';
    const s = document.createElement('span'); s.textContent = label;
    const h = document.createElement('h3'); h.textContent = value;
    n.append(s, h);
  });
} else if (document.getElementById('project-title')) {
  const grid = document.querySelector('.detail-content-grid');
  const link = document.getElementById('github-link');
  if (grid) grid.hidden = true;
  if (link) { link.href = 'index.html#projects'; link.removeAttribute('target'); link.firstChild.textContent = 'See all projects '; }
}

// Icons
if (window.lucide) window.lucide.createIcons();
