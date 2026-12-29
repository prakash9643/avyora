# Avyora

Avyora is a React 19 and Vite storefront. Its existing components and Tailwind styling remain the presentation layer; Shopify Storefront API services provide the product catalog, variants, carts, customer account operations, order history, and Shopify-hosted checkout.

## Local development

1. Install Node.js and npm.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and add the Shopify Storefront API configuration.
4. Start Vite with `npm run dev`.

Useful scripts:

- `npm run build` creates the production bundle.
- `npm run lint` runs ESLint.
- `npm run preview` serves the production bundle locally.

## Shopify setup

1. Create a Shopify storefront and publish the products and collections that should appear in Avyora.
2. In Shopify Admin, open **Sales channels** and add/open **Headless**. Create a storefront for this site and use that storefront's public Storefront API token. Grant the product listing and customer scopes listed below. Do not use an Admin API token or private Storefront token in this frontend.
3. In Shopify Admin, enable **Customer accounts** under **Settings → Customer accounts**. In the Headless storefront's **Customer Account API → Manage** settings, choose a **Public client** and grant `customer_read_customers` and `customer_read_orders`.
4. Add the exact OAuth callback `https://www.avyoranatural.com/account/callback`, JavaScript origin `https://www.avyoranatural.com`, and logout URL `https://www.avyoranatural.com` to that client. Add the exact HTTPS ngrok callback URL to the callback list when testing locally.
5. Copy `.env.example` to `.env.local` and set:

   ```dotenv
   VITE_SHOPIFY_STORE_DOMAIN=qse5jr-js.myshopify.com
   VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-public-storefront-token
   VITE_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID=your-public-customer-account-client-id
   VITE_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI=https://your-registered-ngrok-domain.ngrok-free.app/account/callback
   VITE_SHOPIFY_API_VERSION=2026-10
   ```

   The permanent Shopify domain `qse5jr-js.myshopify.com` is verified by its Shopify DNS CNAME and the store's Shopify Customer Account discovery endpoints. Do not set `VITE_SHOPIFY_STORE_DOMAIN` to `checkout.avyoranatural.com` or another checkout/custom domain.
6. Replace the sample ngrok URL with the exact HTTPS callback registered in Shopify. Open the local storefront through that same ngrok origin (not `localhost`) so the OAuth state and PKCE verifier remain available in session storage. Shopify doesn't allow localhost/HTTP callback URLs.
7. In Vercel Production, set `VITE_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI` to exactly `https://www.avyoranatural.com/account/callback`; register that exact callback in Shopify. For Preview, register and set the matching preview-host callback separately. Restart Vite after local environment changes, and redeploy Vercel after deployment variable changes.

Set `VITE_API_URL` in the same file to the existing backend's deployed API URL. That backend continues to serve staff/admin, guest tracking, and other non-Shopify application features.

Vite includes every `VITE_` value in the browser bundle. The Storefront access token must be a **public** Storefront API token. The Customer Account client ID is public by design; authentication uses OAuth authorization-code flow with PKCE. Never put an Admin API token, private Storefront token, OAuth client secret, or other server credential in a `VITE_` variable. This app does not need a private Shopify token or an external CORS proxy.

The Storefront API client defaults to API version `2026-10`; set `VITE_SHOPIFY_API_VERSION` to pin it. Customer Account API and OAuth endpoints are discovered from Shopify's `/.well-known` endpoints instead of hardcoding account subdomains.

### Storefront API access

Enable the least-privilege public Storefront API access required by the configured storefront:

- `unauthenticated_read_product_listings` for products and collections.

Shopify Customer Account API permissions are configured separately on the Headless storefront client. Shopper login, account creation, and account recovery are handled by Shopify's hosted customer account flow; customer profile and order-history queries use OAuth bearer tokens. Cart lines, discounts, variants, and Shopify-hosted checkout continue using the public Storefront API token.

### Adding and publishing products in Shopify Admin

For each product, use **Products → Add product**:

1. **Title** — required; this becomes the storefront product name.
2. **Description** — optional in Shopify, but recommended; the storefront uses it for search and product details.
3. **Media** — add a featured image and any gallery images under Media. The featured image leads product cards and product pages; additional media appears in the product gallery. Use product photography you have rights to publish.
4. **Pricing** — set a price on every variant. Set **Compare-at price** only when showing a genuine reference price; Shopify must have a variant price for it to be purchasable.
5. **Variants** — add option names and values such as `Size: 30ml, 50ml, 100ml` or `Fragrance: ...`. Shopify creates a distinct variant for each combination. The storefront renders option selectors from Shopify and sends that exact variant ID to the cart. Keep a single-variant product as a single variant; no frontend change is needed for either case.
6. **Inventory** — enable **Track quantity** and enter stock when Shopify should enforce inventory. Choose the correct location and decide whether to continue selling when out of stock. Storefront `availableForSale` controls whether a variant can be selected for purchase; inventory quantities may be unavailable under some Shopify settings.
7. **Organization** — choose a product type and add tags as useful. Create collections at **Products → Collections**, choose manual or automated membership, then assign products or configure matching conditions. Product type, tags, and collection membership support existing storefront category filters.
8. **Status and channels** — set product status to **Active**, then in **Publishing / Sales channels and apps** make the product available to the **Headless storefront created for this site**. Also enable **Online Store** only if you want the regular Shopify-hosted storefront to display it. Online Store publication alone may not publish the product to this site's Headless storefront.
9. Save. The Storefront API only returns products published to the storefront associated with its token. Draft, archived, or unpublished products won't appear. A product needs at least one valid priced variant to be included.

**Required for the React storefront:** Active status, publication to this Headless storefront, a product title/handle, and at least one variant with a valid price. A featured image, description, compare-at price, inventory tracking, product type, tags, and collection assignments are optional, but improve presentation and filtering. To appear in a homepage category or collection filter, assign an appropriate Shopify product type/tag/collection; the homepage's New Arrivals section displays the four newest published products.

After you add, update, or unpublish a product, it is fetched on initial load, checked when the visitor returns to the tab, and refreshed every five minutes while visible. In-memory request caching is one minute. Reloading the site also fetches current data. No product-specific frontend edits are required.

## Integration boundaries

- Product and collection data, variant availability, pricing, cart lines and totals, discounts, and checkout URLs are read from Shopify. Product imagery and other curated presentation metadata can still be supplied by the existing frontend where available.
- Checkout is completed on Shopify's hosted checkout. Payment processing, tax, shipping, inventory, and order creation are controlled by Shopify.
- Authenticated shopper sign-in, profile, and order history use Shopify's Customer Account API with OAuth/PKCE. Shopify's Storefront API does not provide the legacy app's guest order lookup or order-cancellation mutation; unauthenticated tracking and staff/admin order tools therefore remain on the existing backend.
- Staff/admin authentication and non-commerce application services continue using the existing backend.
- Shopper access/refresh tokens are held in the browser tab's session storage as required for a public OAuth client; no Shopify Admin or private Storefront token is sent to the browser. Shopify-hosted account pages handle sign-in, registration, and recovery.
- The OAuth callback validates state and compares the returned ID token's nonce claim, but does not treat the decoded ID token as signature verification or customer proof. A session is accepted only after Shopify's Customer Account API accepts the OAuth access token and returns the customer's profile; the browser does not fetch Shopify's JWKS endpoint.
- The Storefront Cart API's `checkoutUrl` sends customers to Shopify-hosted checkout, where Shopify handles contact details, shipping, taxes, discounts, payment, and order confirmation. The Cart API does not provide a custom post-payment return URL, so Shopify does not automatically redirect to the app's legacy `/order-success` page; Shopify order details also aren't synchronized with the existing guest tracking/admin data.
- The existing ₹999 free-shipping progress indicator is presentation-only. Shopify checkout remains authoritative for shipping rates. Several product/cart screens also retain the existing INR-oriented price presentation.

## Validation

Run `npm run lint` and `npm run build` before deployment. Live catalog, customer, cart, and checkout validation additionally requires valid Storefront API configuration and a Shopify store with published products and the required scopes.
