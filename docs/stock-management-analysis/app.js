/**
 * Stock Management System Documentation — Client-Side Interaction Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Search filter for module grid
  const searchInput = document.getElementById('moduleSearchInput');
  const moduleCards = document.querySelectorAll('.module-card');
  const filterPills = document.querySelectorAll('.filter-pill[data-filter]');

  let currentCategory = 'all';
  let currentSearch = '';

  function applyFilters() {
    let visibleCount = 0;
    moduleCards.forEach(card => {
      const title = (card.querySelector('.module-card-title')?.textContent || '').toLowerCase();
      const desc = (card.querySelector('.module-card-desc')?.textContent || '').toLowerCase();
      const category = (card.getAttribute('data-category') || '').toLowerCase();
      const status = (card.getAttribute('data-status') || '').toLowerCase();

      const matchesSearch = !currentSearch || title.includes(currentSearch) || desc.includes(currentSearch);
      const matchesCategory = currentCategory === 'all' || category === currentCategory || status === currentCategory;

      if (matchesSearch && matchesCategory) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    const countElem = document.getElementById('visibleModuleCount');
    if (countElem) {
      countElem.textContent = visibleCount;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-filter').toLowerCase();
      applyFilters();
    });
  });

  // 2. Expandable Accordion Sections
  const accordionHeaders = document.querySelectorAll('.accordion-header');
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const content = header.nextElementSibling;
      const icon = header.querySelector('.accordion-icon');
      if (content.style.display === 'block') {
        content.style.display = 'none';
        if (icon) icon.textContent = '+';
      } else {
        content.style.display = 'block';
        if (icon) icon.textContent = '−';
      }
    });
  });

  // 3. Tab Navigation within detail pages
  const tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabGroup = btn.closest('.tabs-container');
      if (!tabGroup) return;

      const targetTab = btn.getAttribute('data-tab');
      tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      tabGroup.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const pane = tabGroup.querySelector(`.tab-pane[data-pane="${targetTab}"]`);
      if (pane) pane.classList.add('active');
    });
  });

  // 4. Copy Code Snippet
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.closest('.code-container')?.querySelector('pre')?.innerText;
      if (code) {
        navigator.clipboard.writeText(code).then(() => {
          const original = btn.textContent;
          btn.textContent = 'Copied!';
          setTimeout(() => btn.textContent = original, 2000);
        });
      }
    });
  });
});
