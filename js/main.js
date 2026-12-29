document.addEventListener('DOMContentLoaded', () => {
  const content = document.getElementById('content-data');
  if (!content) return;

  const [, frontmatter, ...body] = content.textContent.trim().split(/^---\s*$/m);
  const profile = Object.fromEntries(
    frontmatter.trim().split('\n').map(line => {
      const separator = line.indexOf(':');
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
    })
  );
  const sections = Object.fromEntries(
    body.join('---').split(/^# /m).slice(1).map(section => {
      const [heading, ...lines] = section.split('\n');
      return [heading.toLowerCase(), lines.join('\n').trim()];
    })
  );

  document.getElementById('about-name').textContent = profile.name;
  document.getElementById('about-name-zh').textContent = profile.name_zh;
  document.getElementById('about-appointment').textContent = profile.appointment || '';
  document.getElementById('about-position').textContent = profile.title || '';
  const affiliationLines = document.getElementById('about-affiliation');
  const affiliations = [
    [profile.affiliation, profile.affiliation_url],
    [profile.university, profile.university_url],
    [profile.address && `Address: ${profile.address}`]
  ];
  affiliations.filter(([label]) => label).forEach(([label, url], index) => {
    if (index > 0) affiliationLines.append(document.createElement('br'));
    const line = document.createElement(url ? 'a' : 'span');
    line.textContent = label;
    if (url) line.href = url;
    affiliationLines.append(line);
  });

  const photo = document.getElementById('about-photo');
  if (profile.photo) {
    photo.src = profile.photo;
    photo.alt = [profile.name, profile.name_zh].filter(Boolean).join(' ');
    photo.hidden = false;
    photo.addEventListener('error', () => { photo.hidden = true; }, { once: true });
  }

  const profileLinks = document.getElementById('about-links');
  const links = [
    ['Email', profile.email && 'mailto:' + profile.email],
    ['CV', profile.cv],
    ['Google Scholar', profile.scholar],
    ['ORCID', profile.orcid]
  ];

  links.filter(([label, url]) => label && url).forEach(([label, url]) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = url;
    link.textContent = label;
    item.append(link);
    profileLinks.append(item);
  });

  const footerPartner = document.getElementById('footer-partner');
  if (profile.partner_name && profile.partner_url) {
    footerPartner.href = profile.partner_url;
    footerPartner.setAttribute('aria-label', `${profile.partner_name}'s homepage`);
    footerPartner.hidden = false;
  }

  if (typeof marked !== 'undefined') {
    document.getElementById('about-bio').innerHTML = marked.parse(sections.about || '');

    ['news', 'experience', 'publications', 'service', 'teaching'].forEach(key => {
      const container = document.getElementById('section-' + key);
      const markdown = (sections[key] || '').replace(/^## /gm, '### ');
      const rendered = document.createElement('div');
      rendered.className = 'md-content';
      rendered.innerHTML = marked.parse(markdown);
      container.append(rendered);
    });

    const publications = document.querySelector('#section-publications .md-content');
    const note = publications.querySelector(':scope > p');
    const list = publications.querySelector(':scope > ul');
    if (list) {
      note?.classList.add('publication-note');
      list.className = 'publication-list';

      list.querySelectorAll(':scope > li').forEach(item => {
        const title = item.querySelector('strong');
        const authors = item.querySelector('em');
        const venue = authors?.nextElementSibling;
        if (!title || venue?.tagName !== 'STRONG') return;

        const heading = document.createElement('h3');
        const authorLine = document.createElement('p');
        const venueLine = document.createElement('p');
        const resources = document.createElement('div');
        const details = document.createElement('div');

        heading.className = 'publication__title';
        heading.textContent = title.textContent;
        authorLine.className = 'publication__authors';
        venueLine.className = 'publication__venue';
        venueLine.textContent = venue.textContent;
        resources.className = 'publication__links';
        resources.append(...item.querySelectorAll('a'));

        const authorNames = authors.textContent.split(profile.name);
        if (authorNames.length === 2) {
          const name = document.createElement('strong');
          name.textContent = profile.name;
          authorLine.append(authorNames[0], name, authorNames[1]);
        } else {
          authorLine.textContent = authors.textContent;
        }

        details.append(heading, authorLine, resources);
        item.className = 'publication';
        item.replaceChildren(venueLine, details);
      });
    }
  }
});

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.querySelector('.nav');
  const toggle = nav.querySelector('.nav__toggle');

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => {
    setMenuOpen(toggle.getAttribute('aria-expanded') === 'false');
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  const navLinks = [...nav.querySelectorAll('.nav__link[href^="#"]')];
  if (!navLinks.length) return;
  const pageSections = [...document.querySelectorAll('main > section[id]:not([hidden])')];

  function updateActiveLink() {
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const section = (bottom ? pageSections.at(-1) : pageSections.findLast(
      item => item.getBoundingClientRect().top <= nav.offsetHeight + 24
    )) || pageSections[0];
    const href = '#' + section.id;

    navLinks.forEach(link => {
      if (link.getAttribute('href') === href) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('resize', updateActiveLink);
  updateActiveLink();
});
