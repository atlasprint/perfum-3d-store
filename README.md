# Maison 01

Shopify Online Store 2.0 theme for a fragrance collection.

## Connect a fragrance

1. Open the unpublished theme in Customize. On Home page select Maison fragrance studio.
2. Open a Fragrance block. Select the actual Shopify product in Shopify product. The product must be available to the Online Store in the buyer’s market.
3. Put volume options such as 30 ml, 50 ml and 100 ml, their prices, pictures and stock in the Shopify product variants. Edit the fragrance notes, background and story in the block.
4. Replace the sample artwork and copy before launch. Reorder blocks to choose the hero. The optional hero override affects only the lead image.
5. Save and preview. Unlinked blocks are display samples with no order button or price. A connected product uses the Shopify title. Unavailable options are disabled.

## Checkout

The home drawer uses the locale-aware Shopify Ajax Cart API. It adds a variant ID, changes quantity by line key, and displays Shopify totals including applied discounts. Product pages use Shopify's product form. The drawer and cart submit the checkout button to Shopify's cart route. Shipping and taxes are calculated by Shopify. Checkout requires a store and checkout configuration that allow orders.

## Preview checks

Use an isolated browser session. Test at 390 and 1440 px. Start with an empty bag. Select an available variant and check its price against the catalog. Add it and verify product name, option and total after reloading. Increase, decrease and remove the line. Confirm an empty bag has no checkout action. Add an item again and open checkout from both the drawer and the cart. Stop before entering customer or payment information. Do not publish during testing.
