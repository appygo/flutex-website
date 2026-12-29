(() => {
  // Mobile menu drawer
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Catalog category filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  const prodCards = document.querySelectorAll('.prod-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      prodCards.forEach((card) => {
        const match = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // Spec Configurator + Dynamic SVG Cross-Section
  const cfgProduct = () => document.querySelector('input[name="cfg_product"]:checked')?.value || 'Corrugated Sheet';
  const cfgThick = () => document.querySelector('input[name="cfg_thick"]:checked')?.value || '4 mm';
  const cfgColorInput = () => document.querySelector('input[name="cfg_color"]:checked');
  const cfgFinish = () => document.querySelector('input[name="cfg_finish"]:checked')?.value || 'Corona-Treated (Print Ready)';

  const summaryEl = document.getElementById('cfgSummary');
  const quoteSpecInput = document.getElementById('quoteSpec');
  const svgWallTop = document.getElementById('svgWallTop');
  const svgWallBot = document.getElementById('svgWallBot');
  const svgRibs = document.getElementById('svgRibs');
  const svgGaugeLbl = document.getElementById('svgGaugeLbl');
  const svgColorLbl = document.getElementById('svgColorLbl');

  function updateConfigurator() {
    const product = cfgProduct();
    const thick = cfgThick();
    const colorEl = cfgColorInput();
    const colorName = colorEl ? colorEl.value : 'White';
    const colorHex = colorEl ? colorEl.dataset.hex : '#F4F6F8';
    const strokeHex = colorEl ? (colorEl.dataset.stroke || '#94A3B8') : '#94A3B8';
    const finish = cfgFinish();

    const specString = `${product} · ${thick} · ${colorName} · ${finish}`;
    if (summaryEl) summaryEl.textContent = specString;
    if (quoteSpecInput) quoteSpecInput.value = specString;

    // Dynamically scale the SVG twin-wall height based on mm thickness
    const mm = parseInt(thick, 10) || 4;
    const bodyH = Math.min(72, Math.max(22, 16 + mm * 5.6));
    const wallT = mm >= 8 ? 8 : mm >= 5 ? 6 : 5;
    const yTop = Math.round((130 - bodyH) / 2);
    const yBot = yTop + bodyH - wallT;

    if (svgWallTop) {
      svgWallTop.setAttribute('y', yTop);
      svgWallTop.setAttribute('height', wallT);
      svgWallTop.setAttribute('fill', colorHex);
      svgWallTop.setAttribute('stroke', strokeHex);
    }
    if (svgWallBot) {
      svgWallBot.setAttribute('y', yBot);
      svgWallBot.setAttribute('height', wallT);
      svgWallBot.setAttribute('fill', colorHex);
      svgWallBot.setAttribute('stroke', strokeHex);
    }
    if (svgRibs) {
      const innerY = yTop + wallT - 0.5;
      const innerH = Math.max(10, bodyH - wallT * 2 + 1);
      const ribPositions = [32, 66, 100, 134, 168, 202, 236, 270];
      svgRibs.innerHTML = ribPositions
        .map((rx) => `<rect x="${rx}" y="${innerY}" width="5" height="${innerH}" fill="${colorHex}" stroke="${strokeHex}" stroke-width="0.8"/>`)
        .join('');
    }
    if (svgGaugeLbl) svgGaugeLbl.textContent = `${thick} TWIN-WALL PP #5`;
    if (svgColorLbl) svgColorLbl.textContent = `${colorName.toUpperCase()} · ${finish.toUpperCase()}`;
  }

  document.querySelectorAll('#configurator input[type="radio"]').forEach((inp) => {
    inp.addEventListener('change', updateConfigurator);
  });
  updateConfigurator();

  // "Quote this item" quick buttons on product cards
  document.querySelectorAll('.prod-action[data-quote-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.dataset.quoteItem;
      if (quoteSpecInput) quoteSpecInput.value = item;
      const quoteSec = document.getElementById('quote');
      if (quoteSec) quoteSec.scrollIntoView({ behavior: 'smooth' });
      const sizeInput = document.getElementById('qSize');
      if (sizeInput) setTimeout(() => sizeInput.focus(), 450);
    });
  });

  // Lightbox zoom for product photos
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbClose = document.getElementById('lbClose');

  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!lightbox || !lbImg || !lbTitle) return;
      lbImg.src = el.dataset.lightboxSrc;
      lbImg.alt = el.dataset.lightboxTitle || 'Flutex product photo';
      lbTitle.textContent = el.dataset.lightboxTitle || 'Flutex Product';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // Quote Form Submission (validates + shows confirmation + prepares prefilled mailto)
  const form = document.getElementById('quoteForm');
  const sentBox = document.getElementById('formSent');
  const sentMailLink = document.getElementById('sentMailLink');
  const sendAgainBtn = document.getElementById('sendAgainBtn');

  if (form && sentBox) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      if (!name || !email) {
        if (!name) form.elements.name.focus();
        else form.elements.email.focus();
        return;
      }
      const spec = form.elements.spec.value.trim();
      const size = form.elements.size.value.trim() || 'Standard / TBD';
      const qty = form.elements.quantity.value.trim() || 'TBD';
      const company = form.elements.company.value.trim() || '—';
      const phone = form.elements.phone.value.trim() || '—';
      const notes = form.elements.notes.value.trim() || '—';

      const subject = encodeURIComponent(`Flutex Quote / Sample Request — ${spec}`);
      const body = encodeURIComponent(
        `Flutex Spec Request\n` +
        `----------------------------\n` +
        `Spec: ${spec}\n` +
        `Dimensions: ${size}\n` +
        `Quantity: ${qty}\n` +
        `Name: ${name}\n` +
        `Company: ${company}\n` +
        `Email: ${email}\n` +
        `Phone: ${phone}\n` +
        `Notes: ${notes}\n`
      );
      if (sentMailLink) {
        sentMailLink.href = `mailto:info@plastpac.com?subject=${subject}&body=${body}`;
      }
      form.style.display = 'none';
      sentBox.classList.add('show');
    });

    if (sendAgainBtn) {
      sendAgainBtn.addEventListener('click', () => {
        sentBox.classList.remove('show');
        form.style.display = 'block';
        form.reset();
        updateConfigurator();
      });
    }
  }
})();
