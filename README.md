# ShreeDesk

Developer • Abhishek Raj Shrivastava • shreedesk.ars@gmail.com

Node 24.24 or compatible, npm ci, npm test, npm run build. Publish the contents of dist as static files at the root of shreedesk.in. Run npm run preview to inspect the build. No backend, email service, database or API keys are required. The contact page prepares a mail draft. The visitor sends it in their email app.

There are 17 pre-rendered React routes with clean URLs and 47 additional app pages under public/apps. Product pages link to their local copies and to their independent hosts. The local copies use the product subdomain as canonical. Each hosted product has its own robots file and sitemap.

The six products are Office, PDFMaster, Data, Play, Blog and Labs. Edit global settings in src/config/site.ts, landing page content in src/data and search in src/lib/routes.ts. The source bundle includes a sibling apps project. In apps, run npm ci, npm run build, npm test and node sync.mjs ../master to regenerate public/apps, branding and src/data/products.ts from the catalog. Then rebuild this project. Back up manual edits to generated files before syncing.

For updates, deploy to the same project and keep your previous build as a rollback. Test a hard refresh of /products/pdfmaster and /apps/pdf/merge-pdf/ on your domain. The browser does the file processing. Keep original documents, especially signed files. Task lists use local storage per origin. No tracking SDK is included. The hosting provider may log requests.
