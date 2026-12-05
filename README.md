# Cyberus Labs — Public Vercel edition

Four contained Open Redirect training simulations. No login, password, or environment variables. Only predefined fictional .test destinations are accepted; all actual redirects are fixed same-origin paths. Arbitrary external navigation is blocked. This is not a full browser-parser bypass lab.

## Deploy
1. Create a public GitHub repository called cyberus-labs.
2. Upload the contents of this folder, including api/, public/, tests/, package.json and vercel.json.
3. Import the repository in Vercel. Choose Other framework preset, repository root, no environment variables. Deploy.
4. Share the production HTTPS URL with students. Test all four scenarios in Burp Browser before the session.

Run `npm test` locally. No database or npm dependencies. Node 22. Deployment itself has not been tested on Vercel. Public hosting usage may incur costs. The repository exposes source code, so students can read the policy logic if they choose.
