# Render Static Site deployment

The root `render.yaml` configures a visitor-only Render Static Site. It publishes the prerendered
`client/dist` directory; it does not deploy the Express API or enable admin routes. Admin-related
JavaScript assets may still be published, but there is no running admin backend. Direct `/admin`
requests should return 404. Contact, trip-planning and booking forms, newsletter actions and search are not
available in this read-only build; the public pages direct visitors to the contact details instead.

## Deploy

1. Push this repository to GitHub and make sure the latest public content is present in the committed
   seed data and `content/client` files. The Render build does not have access to your local ignored
   SQLite database or edits made only through a local admin.
2. In Render, choose **New → Blueprint**, connect the repository and select the branch to deploy.
   Render reads `render.yaml`; the publish directory is `client/dist`.
3. When prompted, set `SITE_URL` to the final public origin (for example
   `https://hakunamatata-tanzania.onrender.com`). Set it again if you later change to a custom domain.
4. Add the confirmed contact details as build environment variables where available:
   `CONTACT_EMAIL`, `CONTACT_PHONE`, `WHATSAPP_NUMBER`, `OFFICE_ARUSHA_ADDRESS`,
   `OFFICE_DAR_ADDRESS`, and `OFFICE_ZANZIBAR_ADDRESS`. Without confirmed contact details, visitors
   may have no way to contact you. Redeploy after
   changing any of them because their values are included in the prerendered HTML.
5. Wait for the build to complete, then verify the site root, a nested safari URL, `/contact`, and
   `/admin`. Public pages should load; `/admin` should return 404.

The build creates a temporary SQLite database, applies migrations and seeds content so the existing
prerenderer can generate complete HTML. That database is only a build-time source: it is not deployed
or persisted. Content and contact changes made only in an admin database will not appear until they
are moved into the committed seed/content sources. A future launch that needs working forms, search
or admin requires a separate API deployment and a persistent production database.

The site URL and contact settings are public build-time values. Do not put credentials, API keys or
admin passwords in the client build environment.
