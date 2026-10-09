var __ppt=function(k,f){var s=window.PPThemeStrings;return(s&&s[k])||f};
/* Scoped, progressively enhanced conversion modules. No tracking or external scripts. */
(() => {
  const states = new WeakMap();
  const init = (scope = document) => {
    scope.querySelectorAll('[data-product-section]').forEach(section => {
      if (states.has(section)) return;
      const wrapper = section.parentElement;
      const form = section.querySelector('.product-form');
      const button = form?.querySelector('[data-add-button]');
      const sticky = wrapper.querySelector('[data-sticky-purchase]');
      const sync = () => {
        if (!sticky || !button) return;
        const stickyButton = sticky.querySelector('[data-sticky-add]');
        stickyButton.disabled = button.disabled;
        stickyButton.textContent = button.textContent;
        sticky.querySelector('[data-sticky-price]').textContent = section.querySelector('[data-price]').textContent;
        const labels = [...section.querySelectorAll('[data-option-position] input:checked')].map(n => n.value);
        sticky.querySelector('[data-sticky-option]').textContent = labels.join(' / ');
      };
      let observer, mutation;
      if (sticky && button) {
        observer = new IntersectionObserver(entries => {
          const entry = entries[0];
          sticky.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
          sync();
        });
        observer.observe(button);
        mutation = new MutationObserver(sync);
        mutation.observe(button, {subtree:true, childList:true, attributes:true, attributeFilter:['disabled']});
      }
      states.set(section, {observer, mutation});
    });
    scope.querySelectorAll('[data-offer-deadline]').forEach(node => {
      if (states.has(node)) return;
      const deadline = Date.parse(node.dataset.offerDeadline);
      const output = node.querySelector('[data-countdown]');
      const module = node.closest('.nova-module');
      const update = () => {
        const difference = deadline - Date.now();
        if (!Number.isFinite(deadline) || difference <= 0) {
          module.hidden = true;
          return false;
        }
        const hours = Math.floor(difference / 3600000);
        const minutes = Math.floor(difference / 60000) % 60;
        const seconds = Math.floor(difference / 1000) % 60;
        output.textContent = `${__ppt('ends_in','Ends in')} ${hours}h ${String(minutes).padStart(2,'0')}m ${String(seconds).padStart(2,'0')}s`;
        return true;
      };
      if (!update()) return;
      const interval = setInterval(() => { if (!update()) clearInterval(interval); }, 1000);
      states.set(node, {interval});
    });
  };
  document.addEventListener('input', event => {
    if (event.target.matches('[data-reveal]')) event.target.closest('[data-before-after]').style.setProperty('--reveal', `${event.target.value}%`);
  });
  document.addEventListener('change', event => {
    if (!event.target.matches('[data-options] input')) return;
    const section = event.target.closest('[data-product-section]');
    const variants = JSON.parse(section.parentElement.querySelector('[data-variant-data]').textContent);
    const choices = [...section.querySelectorAll('[data-option-position]')].map(group => group.querySelector('input:checked')?.value);
    const variant = variants.find(v => v.options.every((v,i) => v === choices[i]));
    const saving = section.querySelector('[data-savings]');
    saving.hidden = !variant?.onSale;
    saving.textContent = variant?.onSale ? `Save ${variant.savings}` : '';
    const stock = section.querySelector('[data-stock-status]');
    stock.textContent = !variant ? __ppt('unavailable_combination','Unavailable combination') : variant.available ? __ppt('available','Available') : __ppt('sold_out','Sold out');
    const inventory = section.querySelector('[data-inventory]');
    const show = section.dataset.showInventory === 'true' && variant?.inventoryTracked && variant.inventoryPolicy === 'deny' && variant.inventory > 0 && variant.inventory <= Number(section.dataset.inventoryThreshold);
    inventory.hidden = !show;
    inventory.textContent = show ? `Only ${variant.inventory} available` : '';
  });
  document.addEventListener('nova:cart-updated', event => {
    const cart = event.detail;
    document.querySelectorAll('[data-shipping-progress]').forEach(node => {
      const threshold = Number(node.dataset.threshold);
      const remaining = threshold - cart.total_price;
      const currency = typeof cart.currency === 'string' ? cart.currency : cart.currency?.iso_code;
      const money = n => new Intl.NumberFormat(window.Nova?.locale || 'en', {style:'currency',currency:currency || window.Nova?.currency || 'USD'}).format(n / 100);
      node.querySelector('[data-shipping-message]').textContent = remaining > 0 ? `${money(remaining)} ${__ppt('free_ship_away','away from the free shipping threshold. Eligibility confirmed at checkout.')}` : node.dataset.qualified;
      node.querySelector('progress').value = Math.min(cart.total_price, threshold);
    });
  });
  init();
  document.addEventListener('shopify:section:load', event => init(event.target));
  document.addEventListener('shopify:section:unload', event => {
    event.target.querySelectorAll('[data-product-section], [data-offer-deadline]').forEach(node => {
      const state = states.get(node);
      state?.observer?.disconnect();state?.mutation?.disconnect();clearInterval(state?.interval);
      states.delete(node);
    });
  });
})();
