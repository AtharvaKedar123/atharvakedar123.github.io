// Page ready
window.addEventListener('DOMContentLoaded', () => {
  requestAnimationFrame(() => document.body.classList.add('loaded'));
});

// Footer year
const year = document.getElementById('current-year');
if (year) year.textContent = new Date().getFullYear();

// Scroll reveal
const revealElements = document.querySelectorAll('.reveal');

// Small stagger by section position keeps scrolling smooth instead of everything appearing at once
revealElements.forEach((el, index) => {
  el.style.setProperty('--reveal-delay', `${Math.min((index % 4) * 55, 165)}ms`);
});
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add('active'));
}

// Cursor light — immediate GPU tracking with no positional lag
const cursorGlow = document.querySelector('.cursor-glow');
const rootStyle = document.documentElement.style;

let latestPointerX = window.innerWidth * 0.5;
let latestPointerY = window.innerHeight * 0.35;
let cursorFramePending = false;

function renderPointer() {
  cursorFramePending = false;

  if (cursorGlow) {
    cursorGlow.style.transform =
      `translate3d(${latestPointerX}px, ${latestPointerY}px, 0) translate(-50%, -50%)`;
  }

  const normalizedX = (latestPointerX / window.innerWidth - 0.5) * 42;
  const normalizedY = (latestPointerY / window.innerHeight - 0.5) * 32;

  rootStyle.setProperty('--motion-x', `${normalizedX.toFixed(2)}px`);
  rootStyle.setProperty('--motion-y', `${normalizedY.toFixed(2)}px`);
}

document.addEventListener('pointermove', (e) => {
  latestPointerX = e.clientX;
  latestPointerY = e.clientY;

  if (!cursorFramePending) {
    cursorFramePending = true;
    requestAnimationFrame(renderPointer);
  }
}, { passive: true });

renderPointer();

if (cursorGlow) {
  document.addEventListener('mouseleave', () => {
    cursorGlow.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursorGlow.style.opacity = '1';
  });
}

// Navbar + progress + active links
const navbar = document.querySelector('.navbar');
const progress = document.querySelector('.scroll-progress span');
const navAnchors = document.querySelectorAll('.nav-links a');
const sectionIds = ['about', 'skills', 'experience', 'projects', 'contact'];

function onScroll() {
  const y = window.scrollY;
  rootStyle.setProperty('--scroll-shift', `${Math.min(y, 1600)}px`);
  if (navbar) navbar.classList.toggle('scrolled', y > 18);

  if (progress) {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
  }

  let current = '';
  sectionIds.forEach((id) => {
    const section = document.getElementById(id);
    if (section && y >= section.offsetTop - 220) current = `#${id}`;
  });

  navAnchors.forEach((a) => {
    a.classList.toggle('active-link', a.getAttribute('href') === current);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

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

// Subtle magnetic buttons
const magneticButtons = document.querySelectorAll('.magnetic');
magneticButtons.forEach((button) => {
  button.addEventListener('mousemove', (e) => {
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    button.style.transform = `translate3d(${x * 0.055}px, ${y * 0.075}px, 0)`;
  });
  button.addEventListener('mouseleave', () => { button.style.transform = ''; });
});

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
