
window.addEventListener('DOMContentLoaded', () => {
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  if (window.lucide) window.lucide.createIcons();

  const year = document.getElementById('current-year');
  if (year) year.textContent = new Date().getFullYear();

  setupReveal();
  setupProgressAndNav();
  setupTyping();
  setupMetricCounters();
  setupPageVisibilityPerformance();
  setupPerformanceVisibility();
  setupProjectDetail();
});

function setupReveal() {
  const items = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('active'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  items.forEach(el => observer.observe(el));
}

function setupProgressAndNav() {
  const progress = document.querySelector('.scroll-progress span');
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
  const sectionIds = ['about', 'stack', 'experience', 'projects', 'extracurriculars', 'contact'];
  const sections = sectionIds
    .map((id) => ({ id, el: document.getElementById(id) }))
    .filter((item) => item.el);

  let sectionPositions = [];
  let ticking = false;
  let currentHash = '';

  const measure = () => {
    sectionPositions = sections.map(({ id, el }) => ({
      hash: `#${id}`,
      top: el.offsetTop
    }));
  };

  const render = () => {
    ticking = false;

    const y = window.scrollY;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;

    if (progress) {
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }

    let nextHash = '';
    for (let i = 0; i < sectionPositions.length; i += 1) {
      if (y >= sectionPositions[i].top - 220) {
        nextHash = sectionPositions[i].hash;
      } else {
        break;
      }
    }

    if (nextHash !== currentHash) {
      currentHash = nextHash;
      navLinks.forEach((link) => {
        link.classList.toggle(
          'active-link',
          link.getAttribute('href') === currentHash
        );
      });
    }
  };

  const requestRender = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(render);
  };

  measure();
  render();

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', () => {
    measure();
    requestRender();
  }, { passive: true });
}

function setupTyping() {
  const target = document.getElementById('typed-role');
  if (!target) return;

  const roles = [
    'Spring Boot microservices',
    'Event-driven flows with Kafka',
    'REST APIs with OpenAPI docs',
    'PostgreSQL + Spring Data JPA',
    'Tested, containerised services'
  ];

  let roleIndex = 0;
  target.textContent = roles[roleIndex];

  const swapRole = () => {
    target.classList.add('role-fade');

    window.setTimeout(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      target.textContent = roles[roleIndex];
      target.classList.remove('role-fade');
    }, 180);
  };

  window.setInterval(swapRole, 2800);
}

const projects = {
  orders: {
    title: 'Order Management Microservices Platform',
    category: 'Microservices / Event-driven',
    tech: ['Java 21', 'Spring Boot 3', 'Spring Cloud', 'Kafka', 'PostgreSQL', 'Redis', 'Docker'],
    description: 'An e-commerce order flow split into four Spring Boot microservices. Requests enter through Spring Cloud Gateway, services discover each other through Eureka, and the order and inventory services coordinate through Kafka events so one slow service never blocks a customer.',
    facts: [['Services', '6, one DB each'], ['Messaging', 'Kafka + outbox'], ['Coverage', '92% lines, 30 tests']],
    features: [
      'User, Product, Order and Inventory services behind Spring Cloud Gateway',
      'Eureka service discovery and OpenFeign for synchronous calls',
      'Kafka order flow with idempotent consumers and dead-letter topics',
      'Transactional outbox so an order is never saved without its event',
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

  wallet: {
    title: 'Digital Wallet & Payments API',
    category: 'Fintech REST API',
    tech: ['Java 17', 'Spring Boot', 'Spring Security', 'Spring Data JPA', 'PostgreSQL', 'Redis', 'Docker'],
    description: 'A REST API for user wallets, peer-to-peer transfers and transaction history. It focuses on the problems payment systems face in production: concurrent updates to the same balance, duplicate requests from client retries, and an audit trail that always adds up.',
    facts: [['Consistency', 'Double-entry ledger'], ['Concurrency', 'Optimistic locking'], ['Retries', 'Redis idempotency keys']],
    features: [
      'Wallet creation, top-up, peer-to-peer transfer and paginated transaction history',
      'Spring Security with JWT access and refresh tokens',
      '@Transactional transfers with optimistic locking (@Version) on balances',
      'Double-entry ledger: every transfer writes a matching debit and credit',
      'Idempotency keys in Redis so a retried request never pays twice',
      'Per-user rate limiting and OpenAPI documentation',
      'JUnit 5, Mockito and Testcontainers tests for concurrent and retried transfers'
    ],
    flow: [
      'Client sends POST /api/v1/transfers with a JWT and an Idempotency-Key header',
      'API checks Redis: a repeated key returns the original result',
      'Service opens a transaction and loads both wallets with their versions',
      'Ledger writes the debit and credit, and balances update under optimistic locking',
      'On a version conflict the transfer retries safely; on success it returns 201'
    ],
    learned: [
      'Optimistic locking prevents lost updates without slowing every request',
      'Idempotency keys are essential wherever clients can retry a payment',
      'A ledger makes balances auditable instead of a single mutable number'
    ],
    github: 'https://github.com/AtharvaKedar123/digital-wallet-api'
  },

  incident: {
    title: 'Incident Management REST API',
    category: 'Spring Boot REST API',
    tech: ['Java 17', 'Spring Boot', 'Spring Data JPA', 'PostgreSQL', 'Flyway', 'Swagger'],
    description: 'A Spring Boot REST service for logging, assigning and resolving cybersecurity incidents. It grows my earlier PostgreSQL incident-tracking schema into a layered API with validation, pagination, migrations and documentation.',
    facts: [['Report query', '46 ms → 9 ms'], ['Test data', '500,000 incidents'], ['Coverage', '94% lines, 23 tests']],
    features: [
      'Controller, service and repository layers with DTOs',
      'Paginated, filterable endpoints by severity, status and affected system',
      'Bean Validation and global exception handling with @ControllerAdvice',
      '@EntityGraph on list queries to avoid the N+1 problem',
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
      'A covering index turned the report into an index-only scan: 46 ms to 9 ms on 500,000 rows',
      'One @ControllerAdvice keeps error responses consistent across endpoints',
      'Flyway makes schema changes reviewable like code'
    ],
    github: 'https://github.com/AtharvaKedar123/incident-management-api'
  },

  bot: {
    title: 'Crypto Price Alert Bot',
    category: 'Java Backend Project',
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
    category: 'Java OOP Project',
    tech: ['Java', 'OOP', 'Collections', 'Simulation'],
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
    category: 'Java DSA Project',
    tech: ['Java', 'DSA', 'HashMap', 'Doubly Linked List'],
    description: 'A Least Recently Used cache built on a HashMap over a doubly linked list, giving O(1) get and put. It is the same eviction idea behind caches like Redis and Caffeine.',
    facts: [['get()', 'O(1)'], ['put()', 'O(1)'], ['Eviction', 'Least recently used']],
    features: [
      'O(1) get and put operations',
      'Least-recently-used eviction when capacity is reached',
      'HashMap for lookup, doubly linked list for recency order',
      'Sentinel head and tail nodes to remove edge cases'
    ],
    flow: [
      'get(key) finds the node in the HashMap',
      'The node moves to the head of the list',
      'put(key) adds a node at the head',
      'At capacity, the tail node is evicted'
    ],
    learned: [
      'Combining two data structures to get constant time for both operations',
      'Why sentinel nodes make linked-list code simpler and safer'
    ],
    github: 'https://github.com/AtharvaKedar123/Data_structure_And_Algorithms_With_JAVA/tree/main/LRU%20Cache%20Implementation'
  }
};

function setupProjectDetail() {
  const titleEl = document.getElementById('project-title');
  if (!titleEl) return;

  const id = new URLSearchParams(window.location.search).get('id');
  const project = projects[id];

  if (!project) {
    titleEl.textContent = 'Project not found';
    const desc = document.getElementById('project-description');
    if (desc) desc.textContent = 'This case study does not exist. Go back to the project list to choose one.';
    document.querySelectorAll('.impact-grid, .detail-layout').forEach((el) => { el.hidden = true; });
    const link = document.getElementById('github-link');
    if (link) { link.href = 'index.html#projects'; link.removeAttribute('target'); }
    return;
  }

  const setText = (elId, value) => {
    const el = document.getElementById(elId);
    if (el) el.textContent = value;
  };

  document.title = `${project.title} | Atharva Kedar`;
  setText('project-title', project.title);
  setText('project-category', project.category);
  setText('project-description', project.description);

  const factIds = [['fact-one-label', 'metric-one'], ['fact-two-label', 'metric-two'], ['fact-three-label', 'metric-three']];
  project.facts.forEach(([label, value], i) => {
    if (!factIds[i]) return;
    setText(factIds[i][0], label);
    setText(factIds[i][1], value);
  });

  const githubLink = document.getElementById('github-link');
  if (githubLink) githubLink.href = project.github;

  const fill = (elId, items, tag) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = '';
    items.forEach((text) => {
      const node = document.createElement(tag);
      node.textContent = text;
      el.appendChild(node);
    });
  };

  fill('tech-stack', project.tech, 'span');
  fill('features', project.features, 'div');
  fill('flow', project.flow, 'li');
  fill('learned', project.learned, 'li');

  if (window.lucide) window.lucide.createIcons();
}


function setupMetricCounters() {
  const metrics = document.querySelectorAll('.metric-number[data-value]');
  if (!metrics.length) return;

  const animateMetric = (el) => {
    if (el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';

    const target = Number(el.dataset.value || 0);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || '';
    const duration = target >= 50 ? 1400 : 1200;
    const startTime = performance.now();

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const frame = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const current = target * easeOutCubic(progress);

      if (decimals > 0) {
        el.textContent = `${current.toFixed(decimals)}${suffix}`;
      } else {
        el.textContent = `${Math.round(current)}${suffix}`;
      }

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = decimals > 0
          ? `${target.toFixed(decimals)}${suffix}`
          : `${Math.round(target)}${suffix}`;
      }
    };

    requestAnimationFrame(frame);
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateMetric(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .55 });

    metrics.forEach((metric) => observer.observe(metric));
  } else {
    metrics.forEach(animateMetric);
  }
}


function setupPageVisibilityPerformance() {
  const update = () => {
    document.documentElement.classList.toggle('page-paused', document.hidden);
  };

  document.addEventListener('visibilitychange', update, { passive: true });
  update();
}


function setupPerformanceVisibility() {
  const targets = [
    document.getElementById('home'),
    document.getElementById('stack'),
    document.getElementById('extracurriculars')
  ].filter(Boolean);

  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('perf-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle(
        'perf-visible',
        entry.isIntersecting
      );
    });
  }, {
    rootMargin: '180px 0px 180px 0px',
    threshold: 0
  });

  targets.forEach((el) => observer.observe(el));
}
