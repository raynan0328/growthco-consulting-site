# GrowthCo. — Consulting Client Acquisition Website

A responsive, editorial-style consulting website and funnel demonstration.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

Vite output directory: `dist`.

## Included demo functionality

- Animated full-screen navigation overlay with a circular menu trigger.
- Responsive landing page with GSAP/ScrollTrigger reveal motion and Lenis smooth scrolling (CDN-loaded, with graceful fallback).
- Free resource email capture demo.
- Three-step consultation application with required-field validation, progress indicator, confirmation state, and reference number.
- Demo submissions are stored in `sessionStorage` only.

## Important integration note

This is a frontend portfolio demonstration. It does not send email, deliver a real downloadable guide, create a GoHighLevel contact, book a calendar appointment, or trigger live workflows. Those functions can be connected in a client's GoHighLevel account using native forms/surveys, custom fields, calendars, pipelines, and workflows.

Images and fonts are loaded from external services (Unsplash and Google Fonts); an internet connection is needed for those assets. GSAP and Lenis are loaded from CDNs.

## Suggested Cloudflare Pages settings

- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`
