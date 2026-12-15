const data = require('./data');
const { esc, safeUrl, internalHref } = require('./escape');
const { icon, stampMark } = require('./icons');
const {
  button, sectionHead, pageHero, valueCard, processStep, ctaBand, industryBadge,
  statRow, servicePhotoMeta, panelLabel, eyebrow, eyebrowOnDark, accordionItem,
} = require('./ui');

// ---- Home page (Dec 2026 light redesign) ----
// Structure: light hero with an illustrative "month with Maven" status card,
// proof strip, audience tabs, 4-step start, people (testimonials + team),
// one navy international band, free tools, industries strip, short FAQ, CTA.

// Illustrative status card in the hero. Keeps the .home-finance-panel class
// (UI tests assert it is visible and never runs a permanent animation on the
// panel itself); only its rows/bars animate in once, via the reveal system.
function homeFinancePanel() {
  const rows = [
    { icon: 'ledger', title: 'Books reconciled', note: 'Bank, cash and ledgers matched' },
    { icon: 'shield', title: 'VAT & TDS filed', note: 'Returns submitted before the deadline' },
    { icon: 'users', title: 'Payroll & SSF processed', note: 'Salaries, deductions and records' },
    { icon: 'barChart', title: 'Management report ready', note: 'Key numbers explained in plain language' },
  ];
  const bars = [38, 52, 46, 64, 58, 76, 71, 88];
  return `<aside class="home-finance-panel home-status-card reveal" aria-label="Example of a typical month with Maven">
    <div class="home-status-head">
      <div>
        <span class="home-status-kicker">A typical month with Maven</span>
        <strong class="home-status-title">Month-end checklist</strong>
      </div>
      <span class="home-status-tag">Example</span>
    </div>
    <ul class="home-status-list">
      ${rows.map((r) => `<li class="home-status-row">
        <span class="home-status-icon">${icon(r.icon)}</span>
        <span class="home-status-copy"><strong>${esc(r.title)}</strong><small>${esc(r.note)}</small></span>
        <span class="home-status-check" aria-hidden="true">${icon('check')}</span>
      </li>`).join('')}
    </ul>
    <div class="home-status-chart" aria-hidden="true">
      <span class="home-status-chart-label">Clearer numbers, month after month</span>
      <div class="home-status-bars">${bars.map((h) => `<span style="--h:${h}%"></span>`).join('')}</div>
    </div>
    <div class="home-status-foot">${icon('clock')}<span>Deadlines tracked for you — no last-minute rush</span></div>
  </aside>`;
}

function homeAudienceTabs() {
  const svc = (key) => `services.html#${key}`;
  const audiences = [
    {
      id: 'nepal',
      tab: 'Nepal businesses',
      icon: 'building',
      title: 'Stay compliant and always know your numbers.',
      text: 'For companies, shops, restaurants, NGOs and service firms across Nepal that want accurate books and on-time filings without chasing deadlines.',
      points: [
        { label: 'Monthly bookkeeping & reconciliations', href: svc('bookkeeping') },
        { label: 'VAT, TDS & income tax filing', href: svc('tax') },
        { label: 'Payroll, SSF & staff records', href: svc('payroll') },
        { label: 'Monthly management reports', href: svc('reporting') },
      ],
      cta: { label: 'Explore our services', href: 'services.html' },
      cta2: { label: 'See packages', href: 'packages.html' },
      image: 'card-bookkeeping',
      alt: 'Organised accounting records on a desk',
    },
    {
      id: 'international',
      tab: 'International clients',
      icon: 'globe',
      title: 'Reliable remote accounting from Kathmandu.',
      text: 'For overseas businesses and accounting firms that need dependable bookkeeping and month-end support, working inside the systems you already use.',
      points: [
        { label: 'Remote bookkeeping & month-end close', href: 'global-outsourcing.html' },
        { label: 'International accounting support', href: 'international-accounting.html' },
        { label: 'Virtual CFO & management reporting', href: 'virtual-cfo.html' },
        { label: 'NFRS / IFRS reporting support', href: 'nfrs-ifrs.html' },
      ],
      cta: { label: 'Explore international services', href: 'global-outsourcing.html' },
      cta2: { label: 'How remote work runs', href: 'international-accounting.html' },
      image: 'card-reporting',
      alt: 'Financial reports and charts being reviewed',
    },
    {
      id: 'startups',
      tab: 'Startups & new companies',
      icon: 'rocket',
      title: 'Set up correctly from day one.',
      text: 'For founders registering a new company or getting the first year of accounting and tax right — so growth is never held back by paperwork.',
      points: [
        { label: 'Company registration & setup', href: svc('registration') },
        { label: 'PAN / VAT registration', href: svc('registration') },
        { label: 'Simple monthly compliance', href: svc('tax') },
        { label: 'Startup Setup Package', href: 'packages.html' },
      ],
      cta: { label: 'See the startup package', href: 'packages.html' },
      cta2: { label: 'Documents you will need', href: 'documents-needed.html' },
      image: 'card-registration',
      alt: 'Company registration documents being prepared',
    },
  ];

  return `<div class="home-audience" data-tabs>
    <div class="home-audience-tabs" role="tablist" aria-label="Who we help">
      ${audiences.map((a, i) => `<button type="button" class="home-audience-tab${i === 0 ? ' is-active' : ''}" role="tab" id="aud-tab-${a.id}" aria-controls="aud-panel-${a.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${icon(a.icon)}<span>${esc(a.tab)}</span></button>`).join('')}
    </div>
    ${audiences.map((a, i) => `<div class="home-audience-panel${i === 0 ? ' is-active' : ''}" role="tabpanel" id="aud-panel-${a.id}" aria-labelledby="aud-tab-${a.id}">
      <div class="home-audience-copy">
        <p class="home-audience-label">${icon(a.icon)} ${esc(a.tab)}</p>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.text)}</p>
        <ul class="home-audience-points">
          ${a.points.map((p) => `<li><a href="${internalHref(p.href)}">${icon('check')}<span>${esc(p.label)}</span></a></li>`).join('')}
        </ul>
        <div class="home-audience-actions">
          ${button(`${esc(a.cta.label)} ${icon('arrowRight', 'btn-arrow')}`, a.cta.href, 'primary')}
          <a class="home-text-link" href="${internalHref(a.cta2.href)}"><span>${esc(a.cta2.label)}</span>${icon('arrowRight')}</a>
        </div>
      </div>
      <div class="home-audience-photo">
        <img src="/images/${a.image}.jpg" srcset="/images/${a.image}-640w.jpg 640w, /images/${a.image}-960w.jpg 960w" sizes="(min-width: 900px) 45vw, 100vw" alt="${esc(a.alt)}" loading="lazy" decoding="async">
      </div>
    </div>`).join('')}
  </div>`;
}

function homeTestimonialCard(t) {
  const sentences = String(t.quote || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/);
  const first = sentences[0] || '';
  const praise = sentences.slice(1).find((s) => /professional|responsive|practical|timely/i.test(s));
  const excerpt = praise ? `${first} … ${praise}` : first;
  return `<figure class="home-quote-card reveal">
    <span class="home-quote-mark" aria-hidden="true">“</span>
    <blockquote><p>${esc(excerpt)}</p></blockquote>
    <figcaption>
      <span class="home-quote-avatar" aria-hidden="true">${esc((t.name || 'M').split(/\s+/).map((p) => p[0] || '').slice(0, 2).join('').toUpperCase())}</span>
      <span><strong>${esc(t.name)}</strong><small>${esc([t.role, t.business].filter(Boolean).join(', '))}</small></span>
    </figcaption>
  </figure>`;
}

function homeTeamCard(member) {
  return `<a class="home-team-card" href="${internalHref('team.html')}">
    <span class="home-team-photo"><img src="${esc(safeUrl(member.photo))}" alt="${esc(member.name)}" loading="lazy" decoding="async"></span>
    <strong>${esc(member.name)}</strong>
    <small>${esc(member.role || '')}</small>
  </a>`;
}

function homeToolCard(tool) {
  return `<a class="home-tool-card reveal" href="${internalHref(tool.href)}">
    <span class="home-tool-icon">${icon(tool.icon)}</span>
    <h3>${esc(tool.title)}</h3>
    <p>${esc(tool.text)}</p>
    <span class="home-tool-link"><span>${esc(tool.cta)}</span>${icon('arrowRight')}</span>
  </a>`;
}

function home() {
  const testimonials = (data.testimonials || []).slice(0, 2);
  const team = (data.teamMembers || []).filter((m) => m.photo).slice(0, 4);
  const faqs = (data.faqs || []).slice(0, 5);
  const tools = [
    { icon: 'percent', title: 'Salary income tax', text: 'See your annual tax and take-home pay, slab by slab.', cta: 'Calculate income tax', href: 'calculators.html#calc-tab-tax' },
    { icon: 'ledger', title: 'VAT calculator', text: 'Add 13% VAT to a price, or pull VAT out of a total.', cta: 'Calculate VAT', href: 'calculators.html#calc-tab-vat' },
    { icon: 'briefcase', title: 'TDS calculator', text: 'Work out common withholding on a payment.', cta: 'Calculate TDS', href: 'calculators.html#calc-tab-tds' },
    { icon: 'trendUp', title: 'Loan EMI', text: 'Plan monthly instalments with a full schedule.', cta: 'Calculate EMI', href: 'calculators.html#calc-tab-emi' },
  ];

  return `
  <section class="hero home-hero home-hero--light">
    <div class="container hero-inner home-hero-grid">
      <div class="home-hero-copy reveal-stagger">
        ${eyebrow('Accounting · Tax · Payroll · Virtual CFO')}
        <h1>Your books, taxes and payroll — handled properly, every month.</h1>
        <p class="hero-sub">Maven is a Kathmandu-based accounting firm helping Nepal businesses and international teams with bookkeeping, VAT and income tax, payroll, and clear monthly reporting.</p>
        <div class="hero-actions">
          ${button(`Book a Free Consultation ${icon('arrowRight', 'btn-arrow')}`, 'contact.html', 'primary')}
          ${button(`${icon('whatsapp')} WhatsApp Us`, data.whatsappHref('Hello Maven, I would like to ask about your services.'), 'outline', 'target="_blank" rel="noopener"')}
        </div>
        <div class="home-hero-assurances" aria-label="Service coverage">
          <span>${stampMark('stamp-sm')} Kathmandu-based</span>
          <span>${stampMark('stamp-sm')} Across Nepal</span>
          <span>${stampMark('stamp-sm')} Remote international support</span>
        </div>
      </div>
      ${homeFinancePanel()}
    </div>
  </section>

  <section class="home-proof-strip" aria-label="Maven at a glance">
    <div class="container">
      ${statRow([
        { value: data.brand.foundedYear, label: 'Established in Kathmandu' },
        { value: data.brand.clientsServed, label: 'Clients served' },
        { value: String(data.serviceCategories.length), label: 'Connected service areas' },
        { value: 'Remote', label: 'International delivery available' },
      ])}
    </div>
  </section>

  <section class="section-pad home-audience-section" id="who-we-help">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Who We Help',
        title: 'Finance support shaped around where you are.',
        subtitle: 'Choose what describes you best to see where Maven fits.',
        align: 'center',
      })}
      ${homeAudienceTabs()}
    </div>
  </section>

  <section class="section-pad bg-mist home-process-section" id="how-we-work">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Getting Started',
        title: 'From first call to steady monthly support.',
        subtitle: 'A clear, four-step start — so you always know what happens next.',
        align: 'center',
      })}
      <div class="process-list process-list--row process-list--row-4 process-list--connected" data-process-progress>
        ${[
          { title: 'Free consultation', text: 'Tell us how your business runs and where the pressure is. No obligation.' },
          { title: 'Clear scope & quote', text: 'We agree exactly what we will do, what we need from you, and when.' },
          { title: 'Onboarding', text: 'We organise your records, set up the routine and confirm every deadline.' },
          { title: 'Monthly delivery', text: 'Books, filings and a short report every month, reviewed before it reaches you.' },
        ].map((p, i, arr) => processStep({ ...p, step: String(i + 1).padStart(2, '0') }, i === arr.length - 1)).join('')}
      </div>
    </div>
  </section>

  <section class="section-pad home-people-section">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Clients & Team',
        title: 'Real businesses. Real people behind your books.',
        subtitle: 'You work directly with a small, experienced team — not a call centre.',
        align: 'center',
      })}
      ${testimonials.length ? `<div class="home-quote-grid" role="region" aria-label="Client testimonials" tabindex="0">${testimonials.map(homeTestimonialCard).join('')}</div>` : ''}
      ${team.length ? `<div class="home-team reveal">
        <div class="home-team-grid">${team.map(homeTeamCard).join('')}</div>
        <div class="home-team-links">
          <a class="home-text-link" href="${internalHref('team.html')}"><span>Meet the full team</span>${icon('arrowRight')}</a>
          <a class="home-text-link" href="${internalHref('testimonials.html')}"><span>Read client stories</span>${icon('arrowRight')}</a>
        </div>
      </div>` : ''}
    </div>
  </section>

  <section class="section-pad home-global-premium">
    <div class="container home-global-grid">
      <div class="home-global-copy reveal">
        ${eyebrowOnDark('Global Outsourced Finance')}
        <h2>Accounting capacity for international businesses and firms.</h2>
        <p>Maven supports remote accounting workflows from Kathmandu with defined scopes, structured written communication and the flexibility to work within your existing systems. Start with a focused engagement and grow only when it proves useful.</p>
        <div class="home-global-actions">
          ${button('Explore International Services', 'global-outsourcing.html', 'primary')}
          ${button('International Accounting', 'international-accounting.html', 'ghost-light')}
        </div>
      </div>
      <div class="home-global-proof reveal" aria-label="International delivery strengths">
        <p class="home-global-proof-label">Built for remote collaboration</p>
        ${data.internationalAccounting.benefits.slice(0, 4).map((b, i) => `<article class="home-global-proof-item">
          <span>0${i + 1}</span>
          <div><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></div>
        </article>`).join('')}
      </div>
    </div>
  </section>

  <section class="section-pad home-tools-section">
    <div class="container">
      <div class="home-section-split">
        ${sectionHead({
          eyebrow: 'Free Tools',
          title: 'Quick answers, free to use.',
          subtitle: 'Nepal tax and finance calculators with step-by-step breakdowns. No sign-up needed.',
          align: 'left',
        })}
        <div class="home-section-split-action reveal">${button('All tools & checklists', 'resources.html', 'outline')}</div>
      </div>
      <div class="home-tool-grid">${tools.map(homeToolCard).join('')}</div>
    </div>
  </section>

  <section class="section-pad home-industries-premium">
    <div class="container">
      <div class="home-section-split">
        ${sectionHead({
          eyebrow: 'Industries',
          title: 'Experience across the businesses that keep Nepal running.',
          align: 'left',
        })}
        <div class="home-section-split-action reveal">${button('View All Industries', 'industries.html', 'outline')}</div>
      </div>
      <div class="home-industry-grid reveal-stagger">
        ${data.industries.slice(0, 8).map(industryBadge).join('')}
      </div>
    </div>
  </section>

  ${faqs.length ? `<section class="section-pad bg-mist home-faq-section">
    <div class="container home-faq-grid">
      <div class="home-faq-intro reveal">
        ${eyebrow('Questions')}
        <h2>Common questions, straight answers.</h2>
        <p>Can't find what you need? Ask us directly — call, WhatsApp or send a message.</p>
        <div class="home-faq-actions">
          ${button('All FAQs', 'faq.html', 'outline')}
          <a class="home-text-link" href="${internalHref('contact.html')}"><span>Ask a question</span>${icon('arrowRight')}</a>
        </div>
      </div>
      <div class="accordion home-faq-list reveal">
        ${faqs.map((f, i) => accordionItem({ id: `home-faq-${i}`, headingHtml: esc(f.q), bodyHtml: `<p>${esc(f.a)}</p>`, open: i === 0, headingLevel: 'h3' })).join('')}
      </div>
    </div>
  </section>` : ''}

  ${ctaBand({
    eyebrow: 'Start a Conversation',
    title: 'Ready to hand over the books?',
    subtitle: 'Tell us where the pressure is — compliance, bookkeeping, payroll, reporting or extra remote capacity — and we will suggest the right starting scope.',
    buttons: [
      button('Book a Free Consultation', 'contact.html', 'primary'),
      button(`${icon('whatsapp')} WhatsApp Us`, data.whatsappHref('Hello Maven, I would like to discuss finance, tax, accounting, or outsourced support.'), 'whatsapp', 'target="_blank" rel="noopener"'),
    ],
  })}
  `;
}

function aboutTeamPreviewCard(member, index) {
  const firstSentence = (member.bio || '').split(/(?<=[.!?])\s+/)[0] || '';
  const avatar = member.photo
    ? `<img src="${esc(safeUrl(member.photo))}" alt="${esc(member.name)}" loading="lazy" decoding="async">`
    : `<span class="about-team-initials" aria-hidden="true">${esc((member.name || 'M').split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase())}</span>`;

  return `<article class="about-team-card reveal">
    <div class="about-team-photo">${avatar}<span class="about-team-index">0${index + 1}</span></div>
    <div class="about-team-body">
      <h3>${esc(member.name)}</h3>
      ${member.role ? `<p class="about-team-role">${esc(member.role)}</p>` : ''}
      ${firstSentence ? `<p class="about-team-note">${esc(firstSentence)}</p>` : ''}
    </div>
  </article>`;
}

function about() {
  const h = data.pageHeader('about');
  const leaders = (data.teamMembers || []).slice(0, 3);
  const operatingControls = [
    {
      iconName: 'compass',
      title: 'Define the scope first',
      text: 'We clarify the work, information needed, responsibilities and quotation before an engagement moves into delivery.',
    },
    {
      iconName: 'ledger',
      title: 'Keep records organized',
      text: 'Checklists, schedules and working files are structured so recurring work is easier to review, explain and hand over.',
    },
    {
      iconName: 'shield',
      title: 'Review before delivery',
      text: 'Maven uses an internal review step before completed work is delivered or supported for submission.',
    },
    {
      iconName: 'users',
      title: 'Communicate clearly',
      text: 'Questions, missing information and next steps are raised in plain language so clients can see what is moving and what is waiting.',
    },
  ];

  const connectedScope = [
    {
      number: '01',
      iconName: 'building',
      title: 'Setup, tax & compliance',
      text: 'Business setup support and recurring tax, payroll and compliance work for businesses operating in Nepal.',
      href: 'services.html#tax',
    },
    {
      number: '02',
      iconName: 'ledger',
      title: 'Accounting operations',
      text: 'Bookkeeping, reconciliations, month-end support and the records required to keep the finance function dependable.',
      href: 'outsourced-accounting.html',
    },
    {
      number: '03',
      iconName: 'barChart',
      title: 'Reporting & outsourced finance',
      text: 'Management reporting, Virtual CFO support and structured remote accounting capacity for Nepal and international teams.',
      href: 'global-outsourcing.html',
    },
  ];

  return `
  <section class="about-hero-premium inner-hero">
    <div class="container about-hero-grid">
      <div class="about-hero-copy">
        ${eyebrowOnDark(h.eyebrow)}
        <h1>${esc(h.title)}</h1>
        <p class="about-hero-sub">${esc(h.subtitle)}</p>
        <div class="about-hero-actions">
          ${button('Explore Our Services', 'services.html', 'primary')}
          ${button('Meet the Team', 'team.html', 'ghost-light')}
        </div>
        <div class="about-hero-assurances" aria-label="Maven firm profile highlights">
          <span>${stampMark('stamp-sm')} Kathmandu-based firm</span>
          <span>${stampMark('stamp-sm')} Nepal-wide client support</span>
          <span>${stampMark('stamp-sm')} Remote international delivery</span>
        </div>
      </div>

      <aside class="about-hero-profile" aria-label="Maven firm profile">
        <div class="about-hero-profile-head">
          ${panelLabel('Firm profile')}
          <h2>A focused team with a connected finance scope.</h2>
        </div>
        <div class="about-hero-profile-list">
          <div><span>Established</span><strong>${esc(data.brand.foundedYear)}</strong></div>
          <div><span>Clients served</span><strong>${esc(data.brand.clientsServed)}</strong></div>
          <div><span>Base</span><strong>New Baneshwor, Kathmandu</strong></div>
          <div><span>Delivery</span><strong>Nepal + remote international support</strong></div>
        </div>
        <div class="about-hero-profile-foot">
          ${icon('building')}
          <span>${esc(data.brand.legalName)}</span>
        </div>
      </aside>
    </div>
  </section>

  <section class="section-pad about-story-section">
    <div class="container about-story-layout">
      <div class="about-story-copy reveal">
        ${eyebrow('Who We Are')}
        <h2>A practical finance and business support firm built to stay close to the work.</h2>
        <p>${esc(data.aboutText)}</p>
        <p>${esc(data.aboutClosing)}</p>
        <div class="about-story-actions">
          ${button('View All Services', 'services.html', 'outline')}
        </div>
      </div>
      <div class="about-scope-list reveal-stagger" aria-label="Maven connected service scope">
        ${connectedScope.map((item) => `<a class="about-scope-item" href="${internalHref(item.href)}">
          <span class="about-scope-number">${item.number}</span>
          <span class="about-scope-icon">${icon(item.iconName)}</span>
          <span class="about-scope-copy"><strong>${esc(item.title)}</strong><small>${esc(item.text)}</small></span>
          <span class="about-scope-arrow" aria-hidden="true">${icon('arrowRight')}</span>
        </a>`).join('')}
      </div>
    </div>
  </section>

  <section class="section-pad about-values-section">
    <div class="container about-values-layout">
      <div class="about-values-intro reveal">
        ${eyebrowOnDark('How We Work')}
        <h2>Professional standards should be visible in the day-to-day work.</h2>
        <p>Our values are practical working standards: careful work, controlled handling of information, deadline discipline, straightforward communication and honest scoping.</p>
      </div>
      <div class="about-values-list reveal-stagger">
        ${data.values.map((value, i) => `<article class="about-value-row">
          <span class="about-value-number">${String(i + 1).padStart(2, '0')}</span>
          <div><h3>${esc(value.title)}</h3><p>${esc(value.text)}</p></div>
        </article>`).join('')}
      </div>
    </div>
  </section>

  <section class="section-pad about-controls-section bg-mist">
    <div class="container">
      ${sectionHead({
        eyebrow: 'Engagement Discipline',
        title: 'A controlled working process without unnecessary layers.',
        subtitle: 'The aim is to make finance work easier to follow: clear scope, organized records, review before delivery and direct communication when something needs attention.',
      })}
      <div class="about-control-grid reveal-stagger">
        ${operatingControls.map((item, i) => `<article class="about-control-card">
          <div class="about-control-card-top"><span>0${i + 1}</span><span class="about-control-icon">${icon(item.iconName)}</span></div>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.text)}</p>
        </article>`).join('')}
      </div>
      <div class="about-confidentiality-note reveal">
        <span class="about-confidentiality-icon">${icon('shield')}</span>
        <div>
          <strong>Confidentiality is part of the working model.</strong>
          <p>Client information is handled on a confidential basis and shared internally only with the people working on the engagement. For more detail, see our <a href="${internalHref('privacy.html')}">Privacy Policy</a>.</p>
        </div>
      </div>
    </div>
  </section>

  ${leaders.length ? `<section class="section-pad about-team-section">
    <div class="container">
      <div class="about-team-head">
        ${sectionHead({
          eyebrow: 'People Behind the Work',
          title: 'A team shaped by hands-on accounting, reporting and advisory experience.',
          subtitle: 'Maven combines day-to-day client delivery with experience across accounting, audit, banking, financial reporting and business support.',
          align: 'left',
        })}
        <div class="about-team-head-action reveal">${button('Meet the Full Team', 'team.html', 'outline')}</div>
      </div>
      <div class="about-team-grid reveal-stagger">
        ${leaders.map(aboutTeamPreviewCard).join('')}
      </div>
    </div>
  </section>` : ''}

  <section class="section-pad about-reach-section">
    <div class="container about-reach-grid">
      <article class="about-reach-card about-reach-card--local reveal">
        <span class="about-reach-icon">${icon('mapPin')}</span>
        ${eyebrow('Kathmandu Base')}
        <h2>Local context for businesses operating in Nepal.</h2>
        <p>Maven is based in New Baneshwor, Kathmandu and supports businesses across Nepal with accounting, tax, compliance, payroll, reporting and advisory work.</p>
        <a class="about-reach-link" href="${internalHref('contact.html')}"><span>Contact the Kathmandu team</span>${icon('arrowRight')}</a>
      </article>
      <article class="about-reach-card about-reach-card--global reveal">
        <span class="about-reach-icon">${icon('globe')}</span>
        ${eyebrowOnDark('International Delivery')}
        <h2>Remote finance capacity for international teams.</h2>
        <p>For overseas businesses and accounting firms, Maven provides defined remote accounting and management-reporting support from Kathmandu, working within existing systems where practical.</p>
        <a class="about-reach-link" href="${internalHref('global-outsourcing.html')}"><span>Explore Global Outsourcing</span>${icon('arrowRight')}</a>
      </article>
    </div>
  </section>

  ${ctaBand({
    eyebrow: 'Start a Conversation',
    title: 'Looking for a finance partner that stays close to the work?',
    subtitle: 'Tell us what your business needs today — compliance, accounting, reporting or additional remote finance capacity — and we will help define a practical starting scope.',
    buttons: [button('Book a Free Initial Consultation', 'contact.html', 'primary'), button(`${icon('whatsapp')} WhatsApp Us`, data.whatsappHref('Hello Maven, I would like to learn more about working with your team.'), 'whatsapp', 'target="_blank" rel="noopener"')],
  })}
  `;
}

module.exports = { home, about };
