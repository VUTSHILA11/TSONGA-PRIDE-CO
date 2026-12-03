# Tsonga Pride Co.

Premium streetwear storefront built with React, Vite, TypeScript, Tailwind CSS, Framer Motion and Lucide.

## Run locally

```sh
npm install
npm run dev
```

Create a local `.env` from `.env.example` to configure the free-delivery threshold, support contact, and Instagram URL. Restart Vite after changing environment values.

## Storefront behaviour

- Cart, wishlist, recently viewed items, newsletter signups and demo orders are stored in the browser's LocalStorage.
- `PRIDE10` is the sample promotional code.
- Checkout deliberately does not collect payment. It creates a local demo order so the account and tracking screens can be previewed.
- The order tracking screen shows the locally created confirmation only; carrier tracking is not connected.
- Support links show a setup notice until a WhatsApp number or support email is configured.
- The Instagram link is intentionally left unlinked until the brand account URL is configured.

## Before launch

- Connect a payment provider (for example PayFast or Stripe) through a trusted server-side integration. Do not collect or store payment card details in this frontend.
- Connect an email marketing provider for newsletter subscriptions.
- Add an authentication and data backend (Supabase or Firebase) for customer accounts, inventory and order records. LocalStorage is only for the demo.
- Configure the business WhatsApp number in `VITE_WHATSAPP_PHONE` and connect a shipping provider for live delivery tracking.
- Replace sample product copy, availability, pricing, policies and any promotional terms with confirmed business information.
