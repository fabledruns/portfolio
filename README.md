# jehoshua.me

A custom portfolio experience showcasing selected engineering projects, research directions, and experiments across software, artificial cognition, and agent infrastructure.

**Live:** [jehoshua.me](https://jehoshua.me)

---

## Overview

This repository contains the source code for the portfolio website.

The experience combines editorial typography, an electric-blue visual identity, computational graphics, and interaction-driven motion.

Built with a focus on:

- UX-first interaction design
- Smooth, intentional motion
- Responsive layouts
- Performance and accessibility
- Minimal visual noise
- Custom visual identity

## Tech stack

| Technology | Purpose |
|---|---|
| React | UI |
| TypeScript | Application logic |
| Vite | Build tooling |
| GSAP | Animation orchestration |
| ScrollTrigger | Scroll-based interactions |
| Lenis | Smooth scrolling |
| CSS | Styling and responsive layouts |

## Features

- Custom animated hero experience
- Computational visual elements
- Scroll-linked transitions
- Interactive navigation
- Responsive layouts
- Reduced-motion support
- SEO metadata and structured data
- Optimized image delivery
- Production-oriented asset handling

## Getting started

### Requirements

- Node.js
- npm

### Installation

```bash
git clone <repository-url>
cd <repository-directory>
npm install
```

### Development

```bash
npm run dev
```

### Production build

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Project structure

```text
.
├── public/
│   ├── assets/
│   ├── fonts/
│   ├── favicon/
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/
│   ├── sections/
│   ├── styles/
│   └── ...
├── index.html
├── package.json
└── vite.config.ts
```

*Directory names should reflect the actual repository structure.*

## Design principles

- Motion should improve UX, not obstruct it.
- Typography carries hierarchy.
- Every visual element needs a reason to exist.
- Performance is part of the design.
- Accessibility isn't an optional feature.
- No unnecessary dependencies.

## Deployment

The project produces a production build in `dist/`.

```bash
npm run build
```

Deploy the generated `dist/` directory using your preferred static hosting provider.

---