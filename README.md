# LearnFlow web

The public site and browser studio for LearnFlow. Published lessons open on the learner site. Membership is checked with a Gumroad license key.

Production runs from the Docker image in this repo (`runner` stage, port 3000). Dokploy deploys when `main` is pushed, so ship changes from a branch and merge only when you mean to deploy.

## Scripts

```bash
npm install
npm run dev
npm run build
npm start
```

## Environment variables

`NEXT_PUBLIC_*` values are baked in during `next build`. In Dokploy, set them as Docker **build** arguments, not only as runtime environment variables. The Dockerfile declares these args. Omitting the optional ones leaves analytics and Search Console verification off.

| Variable | Required | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_CONVEX_URL` | No | Account and lesson backend. Default: `https://usable-crab-5.convex.cloud` |
| `NEXT_PUBLIC_LEARNER_ORIGIN` | No | Origin of published learner links. Default: `https://learnflow.letsmotion.net` |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics 4 (`G-…`) or Tag Manager (`GTM-…`). Empty: no analytics script is loaded. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | No | Google Search Console HTML-tag content value. Empty: no verification meta tag. |

See `.env.example`. Do not commit `.env.local` or license keys.

Changing `NEXT_PUBLIC_GA_ID` or `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` needs a new image build before the live site picks it up.

## Public pages

`/`, `/pricing`, `/privacy`, `/terms`, and `/studio`. `/privacy` and `/terms` are drafts for review.
