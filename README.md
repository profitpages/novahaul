# NOVAHAUL: Shopify OS 2.0 theme

A Profit Pages theme from the design team's NOVAHAUL files, adapted for the store builder (shop name and photos from the store, editor and storefront text in nine languages, Profit Pages add-ons).

## Keeping in step with the store builder

The store builder's copy (`store-builder/themes/novahaul/src`) is the live version. It has these, applied there:
- the hardening passes
- the theme editor in nine languages (`t:` keys, `locales/*.schema.json`)
- the add-ons kits in `scripts/theme-addons`, including the product-information blocks: Emoji benefits, Urgency text, Clickable discount, Shipping checkpoints and Quantity selector

This repo was synced from that copy on 2026-10-15.

After changing files here:
1. Commit, then import the theme: `node scripts/import-theme.mjs novahaul ../novahaul-theme`
2. Key and translate any new editor labels:
   - `node scripts/theme-schema-i18n.mjs novahaul`
   - `railway run node scripts/i18n-translate.mjs schema`
3. Copy `themes/novahaul/src` back here, so the two stay identical.

Never import an older checkout of this repo: it would undo the fixes made in the app.
