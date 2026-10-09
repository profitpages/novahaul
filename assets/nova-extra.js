var __ppt=function(k,f){var s=window.PPThemeStrings;return(s&&s[k])||f};
/* NOVAHAUL 1.1 — section-scoped tabs, recommendations by routine, and gallery zoom. */
(() => {
  const ready = new WeakSet();
  function selectTab(group, selected, focus = false) {
    group.querySelectorAll('[data-tab-button]').forEach(button => {
      const active = button === selected;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    const panelId = selected.getAttribute('aria-controls');
    group.querySelectorAll('[data-tab-panel]').forEach(panel => panel.hidden = panel.id !== panelId);
    if (focus) selected.focus();
  }
  function init(scope = document) {
    scope.querySelectorAll('[data-nova-tabs]').forEach(group => {
      if (ready.has(group)) return;
      const first = group.querySelector('[data-tab-button]');
      if (first) selectTab(group, first);
      ready.add(group);
    });
    scope.querySelectorAll('[data-finder-select]').forEach(select => {
      if (ready.has(select)) return;
      const section = select.closest('.nova-extra');
      section.querySelectorAll('[data-finder-panel]').forEach(panel => panel.hidden = panel.id !== select.value);
      ready.add(select);
    });
  }
  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-tab-button]');
    if (tab) selectTab(tab.closest('[data-nova-tabs]'), tab);
    const imageLink = event.target.closest('[data-gallery-open]');
    if (imageLink) {
      const section = imageLink.closest('.nova-extra');
      const dialog = section.querySelector('.extra-gallery-dialog');
      if (!dialog?.showModal) return;
      event.preventDefault();
      const image = document.createElement('img');
      image.src = imageLink.href;
      image.alt = imageLink.querySelector('img')?.alt || '';
      const caption = imageLink.closest('figure').querySelector('figcaption')?.textContent || image.alt;
      dialog.querySelector('[data-gallery-caption]').textContent = caption;
      dialog.querySelector('[data-gallery-image]').replaceChildren(image);
      dialog.showModal();
    }
    if (event.target.matches('.extra-gallery-dialog')) {
      const dialog = event.target, r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    }
  });
  document.addEventListener('keydown', event => {
    const tab = event.target.closest('[data-tab-button]');
    if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    const group = tab.closest('[data-nova-tabs]');
    const tabs = [...group.querySelectorAll('[data-tab-button]')];
    const index = tabs.indexOf(tab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    event.preventDefault();
    selectTab(group, tabs[next], true);
  });
  document.addEventListener('change', event => {
    const select = event.target;
    if (!select.matches('[data-finder-select]')) return;
    const section = select.closest('.nova-extra');
    section.querySelectorAll('[data-finder-panel]').forEach(panel => panel.hidden = panel.id !== select.value);
    const label = select.selectedOptions[0]?.textContent;
    const status = section.querySelector('[data-finder-status]');
    status.textContent = select.value ? `${__ppt('finder_showing','Showing the selected pick for:')} ${label}` : __ppt('finder_prompt','Choose an answer to explore a relevant pick.');
  });
  init();
  document.addEventListener('shopify:section:load', event => init(event.target));
  document.addEventListener('shopify:block:select', event => {
    const tab = event.target.matches?.('[data-tab-button]') ? event.target : event.target.querySelector?.('[data-tab-button]');
    if (tab) selectTab(tab.closest('[data-nova-tabs]'), tab);
    const panel = event.target.closest?.('[data-finder-panel]');
    if (panel) {
      const select = panel.closest('.nova-extra').querySelector('[data-finder-select]');
      select.value = panel.id;
      select.dispatchEvent(new Event('change', {bubbles:true}));
    }
  });
})();
