var __ppt=function(k,f){var s=window.PPThemeStrings;return(s&&s[k])||f};
/* Native forms work without JavaScript. These enhancements use Shopify's locale-aware Ajax API. */
(() => {
  const root = window.Nova?.root || '/';
  const money = amount => new Intl.NumberFormat(window.Nova?.locale || 'en', {style:'currency', currency:window.Nova?.currency || 'USD'}).format(amount / 100);
  const announce = message => { const node = document.querySelector('[data-announcer]'); if (node) node.textContent = message; };
  const openDialog = id => { const dialog = document.getElementById(id); if (dialog && !dialog.open) dialog.showModal(); };
  let busy = false;
  async function request(path, options={}) {
    const response = await fetch(root + path, {...options, headers:{Accept:'application/json', ...(options.headers || {})}});
    const data = await response.json();
    if (!response.ok) throw new Error(data.description || data.message || __ppt('try_again','Please try again.'));
    return data;
  }
  const setCount = count => document.querySelectorAll('[data-cart-count]').forEach(node => node.textContent = count);
  const text = (tag, value, className) => {const node = document.createElement(tag);node.textContent=value;if(className)node.className=className;return node;};
  const safeLink = value => { try { const url = new URL(value, window.location.origin); return url.origin === window.location.origin ? url.pathname + url.search : root + 'cart'; } catch { return root + 'cart'; } };
  function renderCart(cart) {
    const dialog = document.getElementById('CartDialog'); if (!dialog) return;
    const body = dialog.querySelector('[data-cart-body]'); body.replaceChildren();
    const list = document.createElement('div'); list.className='drawer-items';
    if (!cart.items.length) list.append(text('p',__ppt('cart_empty','Your cart is waiting for your first upgrade.')));
    cart.items.forEach(item => {
      const row = document.createElement('article');row.className='drawer-item';
      if (item.image) { const img=document.createElement('img');img.src=item.image;img.alt=item.product_title;img.width=85;img.height=110;row.append(img); } else row.append(text('span','', 'product-placeholder'));
      const details=document.createElement('div'); const heading=document.createElement('h3');const link=text('a',item.product_title);link.href=safeLink(item.url);heading.append(link);details.append(heading);
      if(item.variant_title) details.append(text('p',item.variant_title));
      if(item.selling_plan_allocation) details.append(text('p',item.selling_plan_allocation.selling_plan.name));
      Object.entries(item.properties || {}).forEach(([key,value])=>{if(value&&!key.startsWith('_'))details.append(text('p',`${key}: ${value}`));});
      (item.line_level_discount_allocations || []).forEach(discount=>details.append(text('p',discount.discount_application.title)));
      details.append(text('p',money(item.final_line_price)));
      const qty=document.createElement('div');qty.className='quantity';
      [-1,1].forEach((delta,index)=>{const button=text('button',delta<0?'−':'+');button.type='button';button.dataset.cartKey=item.key;button.dataset.cartQuantity=item.quantity+delta;button.setAttribute('aria-label',`${delta<0?'Decrease':__ppt('increase','Increase')} ${item.product_title} quantity`);if(index===1)qty.append(text('span',String(item.quantity)));qty.append(button);});
      details.append(qty);
      const remove=text('button',__ppt('remove','Remove'),'drawer-remove');remove.type='button';remove.dataset.cartKey=item.key;remove.dataset.cartQuantity='0';remove.setAttribute('aria-label',`${__ppt('remove','Remove')}: ${item.product_title}`);details.append(remove);row.append(details);list.append(row);
    });
    body.append(list);setCount(cart.item_count);
    dialog.querySelector('[data-cart-subtotal]').textContent=money(cart.total_price);
    const discounts=dialog.querySelector('[data-cart-discounts]');
    if(discounts){discounts.replaceChildren();(cart.cart_level_discount_applications || []).forEach(d=>discounts.append(text('p', `${d.title}: −${money(d.total_allocated_amount)}`)));}
    dialog.querySelector('[data-cart-summary]').hidden=!cart.items.length;
    document.dispatchEvent(new CustomEvent('nova:cart-updated', {detail:cart}));
  }
  async function loadCart() {const cart=await request('cart.js');renderCart(cart);return cart;}
  function cartError(message) { const node=document.querySelector('[data-cart-error]');if(node){node.hidden=!message;node.textContent=message;} }
  document.addEventListener('click', async event => {
    const opener=event.target.closest('[data-open]');
    if(opener){event.preventDefault();openDialog(opener.dataset.open);return;}
    const closer=event.target.closest('[data-close]');if(closer){closer.closest('dialog')?.close();return;}
    const bag=event.target.closest('[data-cart-open]');
    if(bag){event.preventDefault();cartError('');openDialog('CartDialog');try{await loadCart();}catch{cartError('Your cart could not be loaded. Please open the full bag page.');const body=document.querySelector('[data-cart-body]');body.replaceChildren();const link=text('a',__ppt('view_cart','View your cart'),'text-link');link.href=root+'cart';body.append(link);}return;}
    const stepper=event.target.closest('[data-quantity-change]');
    if(stepper){const input=stepper.closest('[data-quantity]').querySelector('input');const min=Number(input.min||0);const max=input.max?Number(input.max):Infinity;const step=Number(input.step||1);const current=Number(input.value);const next=(Number.isFinite(current)?current:min)+Number(stepper.dataset.quantityChange)*step;input.value=Math.max(min,Math.min(max,next));input.dispatchEvent(new Event('change',{bubbles:true}));return;}
    const zoom=event.target.closest('[data-image-zoom]');if(zoom){const container=zoom.closest('.container');const dialog=container?.nextElementSibling;if(dialog?.matches('.dialog-image')){event.preventDefault();const img=dialog.querySelector('[data-zoom-image]');img.src=zoom.href;img.alt=zoom.querySelector('img')?.alt||__ppt('product_detail','Product detail');dialog.showModal();}return;}
    const change=event.target.closest('[data-cart-key]');
    if(change&&!busy){busy=true;cartError('');const dialog=change.closest('dialog');dialog.querySelectorAll('[data-cart-key]').forEach(b=>b.disabled=true);const focusedKey=change.dataset.cartKey;const wasRemove=change.dataset.cartQuantity==='0';try{const cart=await request('cart/change.js',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:focusedKey,quantity:Number(change.dataset.cartQuantity)})});renderCart(cart);announce(__ppt('cart_updated','Cart updated.'));const next=[...dialog.querySelectorAll('[data-cart-key]')].find(b=>b.dataset.cartKey===focusedKey);(next||dialog.querySelector('[data-close]')).focus();if(wasRemove)announce(__ppt('item_removed','Item removed from your cart.'));}catch(error){cartError(error.message);}finally{busy=false;dialog.querySelectorAll('[data-cart-key]').forEach(b=>b.disabled=false);} }
  });
  document.addEventListener('submit', async event => {
    const form=event.target.closest('[data-add-form]');if(!form)return;
    event.preventDefault();if(busy)return;busy=true;
    const button=form.querySelector('[type=submit]');const label=button.textContent;
    const errorNode=form.querySelector('[data-form-error]');if(errorNode)errorNode.hidden=true;
    const formData=new FormData(form);
    const controls=[...form.querySelectorAll('[data-options] input,[name=quantity],[data-quantity-change]')].map(node=>({node,disabled:node.disabled}));
    controls.forEach(({node})=>node.disabled=true);
    button.disabled=true;button.textContent=__ppt('adding','Adding…');
    let added=false;
    try {await request('cart/add.js',{method:'POST',body:formData});added=true;announce(__ppt('added','Added to your cart.'));await loadCart();openDialog('CartDialog');}
    catch(error){if(added){window.location.assign(root+'cart');return;}if(errorNode){errorNode.textContent=error.message;errorNode.hidden=false;}announce(error.message);}
    finally{busy=false;controls.forEach(({node,disabled})=>node.disabled=disabled);button.disabled=false;button.textContent=label;}
  });
  document.addEventListener('change',event=>{
    if(event.target.matches('[data-sort]'))event.target.form.requestSubmit();
    if(!event.target.matches('[data-options] input'))return;
    const section=event.target.closest('[data-product-section]');
    const variants=JSON.parse(section.parentElement.querySelector('[data-variant-data]').textContent);
    const choices=[...section.querySelectorAll('[data-option-position]')].map(group=>group.querySelector('input:checked')?.value);
    const variant=variants.find(v=>v.options.every((option,i)=>option===choices[i]));
    section.querySelectorAll('[data-option-position]').forEach((group,i)=>group.querySelector('[data-option-name]').textContent=choices[i]||'');
    const select=section.querySelector('[data-variant-select]');const button=section.querySelector('[data-add-button]');
    const errorNode=section.querySelector('[data-form-error]');errorNode.hidden=true;
    button.disabled=!variant?.available;button.textContent=variant?(variant.available?__ppt('add_to_cart','Add to cart'):__ppt('sold_out','Sold out')):__ppt('unavailable','Unavailable');
    if(!variant){select.value='';section.querySelector('[data-price]').textContent='—';section.querySelector('[data-compare]').hidden=true;announce(__ppt('unavailable_combination','This combination is unavailable.'));return;}
    select.value=String(variant.id);section.querySelector('[data-price]').textContent=variant.price;
    const compare=section.querySelector('[data-compare]');compare.textContent=variant.compare;compare.hidden=!variant.onSale;
    const input=section.querySelector('[name=quantity]');const rule=variant.quantityRule;
    input.min=rule.min;input.step=rule.increment;if(rule.max)input.max=rule.max;else input.removeAttribute('max');
    const min=Number(rule.min),step=Number(rule.increment),max=rule.max?Number(rule.max):Infinity;
    input.value=Math.min(max,Math.max(min,min+Math.floor((Number(input.value)-min)/step)*step));
    const url=new URL(window.location.href);url.searchParams.set('variant',variant.id);window.history.replaceState({},'',url);
    if(variant.mediaId){const media=[...section.querySelectorAll('[data-media-id]')].find(n=>n.dataset.mediaId===String(variant.mediaId));media?.scrollIntoView({block:'nearest',behavior:'smooth'});}
    announce(variant.available?`${choices.join(', ')} selected. ${variant.price}`:__ppt('option_sold_out','This option is sold out.'));
  });
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}));
  const initRecommendations = () => {
    document.querySelectorAll('[data-recommendations]:not([data-initialized])').forEach(node=>{
      node.dataset.initialized='true';const observer=new IntersectionObserver(entries=>{if(!entries.some(e=>e.isIntersecting))return;observer.disconnect();fetch(node.dataset.url).then(r=>{if(!r.ok)throw new Error();return r.text();}).then(html=>{const doc=new DOMParser().parseFromString(html,'text/html');const inner=doc.querySelector('[data-recommendations]');if(inner?.querySelector('.product-grid'))node.innerHTML=inner.innerHTML;}).catch(()=>{});},{rootMargin:'300px'});observer.observe(node);
    });
  };
  initRecommendations();document.addEventListener('shopify:section:load',initRecommendations);

/* ---------- Profit Pages add-ons (assets/pp-addons.js) ---------- */
const ppBaseRender=renderCart;
renderCart=function(cart){ppBaseRender(cart);ppExtras();};
async function ppExtras(){const top=document.querySelector('[data-pp-cart-top]'),bottom=document.querySelector('[data-pp-cart-bottom]');if(!top&&!bottom)return;try{const r=await fetch(root+'?sections=pp-cart-extras',{headers:{Accept:'application/json'}});if(!r.ok)return;const html=(await r.json())['pp-cart-extras']||'';const doc=new DOMParser().parseFromString(html,'text/html');[['top',top],['bottom',bottom]].forEach(([p,el])=>{if(!el)return;const src=doc.querySelector('[data-pp-part="'+p+'"]');el.innerHTML=src?src.innerHTML.trim():'';});const own=document.querySelector('#CartDialog .shipping-progress');if(own&&top)own.hidden=top.innerHTML.trim()!=='';}catch(e){}}
document.addEventListener('pp:cart-updated',()=>{loadCart().catch(()=>{});});
document.addEventListener('pp:added',()=>{openDialog('CartDialog');});
document.addEventListener('pp:error',e=>{cartError((e.detail&&e.detail.message)||'');openDialog('CartDialog');});
document.addEventListener('change',e=>{const t=e.target.closest('[data-pp-qb-tier]');if(!t)return;const form=document.getElementById(t.closest('[data-pp-qb]')?.dataset.form||'');const q=form&&form.querySelector('[name="quantity"]');if(q)q.value=t.value;});
document.addEventListener('change',e=>{const scope=e.target.closest('[data-product-section]');if(!scope||e.target.closest('[data-pp-qb],[data-pp-bundle]'))return;setTimeout(async()=>{const slot=scope.querySelector('[data-pp-section]');const id=scope.querySelector('form [name="id"]')?.value;if(!slot||!id||slot.dataset.ppVariant===id)return;slot.dataset.ppVariant=id;const tier=scope.querySelector('[data-pp-qb-tier]:checked')?.value;try{const r=await fetch(location.pathname+'?variant='+id+'&section_id='+slot.dataset.ppSection);if(!r.ok)return;const doc=new DOMParser().parseFromString(await r.text(),'text/html');['[data-pp-qb]','[data-pp-bundle]'].forEach(sel=>{const a=doc.querySelector(sel),b=scope.querySelector(sel);if(a&&b)b.innerHTML=a.innerHTML;});if(tier){const t=scope.querySelector('[data-pp-qb-tier][value="'+tier+'"]');if(t)t.checked=true;}}catch(err){}},0);});
})();
