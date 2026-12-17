# Maison 01

Shopify Online Store 2.0 theme for a fragrance collection.

## Automatic Orbit

Activate a product on the Online Store and set its type to Perfume or tag it Fragrance. The homepage reads the first 50 visible products in the all-products collection and shows fragrances oldest first. For a larger catalog, pick a dedicated Orbit collection in Maison fragrance studio. Its collection order controls the hero and sequence. Changes apply on reload. Deleted products and empty override blocks create no slides.

Set title, first description paragraph, featured bottle image, variant prices, stock and pictures in Products. Add notes with the custom.fragrance_notes text metafield. Optional Fragrance override blocks can change the cutout, story, tint, notes or family by product. The hero image override affects the first image only. Unavailable sizes display prices and remain disabled.

## Checkout

The home drawer uses the locale-aware Shopify Ajax Cart API. It adds a variant ID, changes quantity by line key, and displays Shopify totals including applied discounts. Product pages use Shopify's product form. The drawer and cart submit the checkout button to Shopify's cart route. Shipping and taxes are calculated by Shopify. Checkout requires a store and checkout configuration that allow orders.

## Preview checks

Use an isolated browser session. Test at 390 and 1440 px. Start with an empty bag. Select an available variant and check its price against the catalog. Add it and verify product name, option and total after reloading. Increase, decrease and remove the line. Confirm an empty bag has no checkout action. Add an item again and open checkout from both the drawer and the cart. Stop before entering customer or payment information. Do not publish during testing.
