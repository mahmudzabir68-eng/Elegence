# Elegence

The public Firebase Hosting build contains a static sample catalogue. Run `npm ci` and `npm run build:hosting` with Node 22.20 or compatible. Firebase uploads only hosting-bn. Build output contains the home page, 42 furniture design pages, 10 room categories, a design gallery, WhatsApp enquiry forms, photo credits, a 404 page, CSS, fonts and illustrative product photos.

The configured Hosting site is elegence in project gen-lang-client-0417244052. Publish updates with 
px firebase deploy --only hosting:elegence --project gen-lang-client-0417244052 --account islamzunaed120@gmail.com`. The public address is https://elegence.web.app/.

## Full local application

The Next.js application uses PostgreSQL. Set DATABASE_URL in .env.local to an isolated loopback PostgreSQL database and LOCAL_PREVIEW=1. Run `node --env-file=.env.local db/setup.mjs` for the sample catalogue, accounts and studio rates. Start the database before building. Run `npm run build`, then `npm start -- -H 127.0.0.1 -p 3185`. Run `npm test` with installed Chrome against that port.

The local preview supports catalogue editing, local OTP, sample COD orders and cancellation. Sign-in codes are stored temporarily under .local-otp. Use fictional details. The studio estimator reads sample database rates. Online payments, external OTP delivery, appointment management, localization, PWA offline support and visualization tools still require implementation or integration.


