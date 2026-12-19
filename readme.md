# Data Knit

**A local-first CSV merger that runs entirely in your browser. Free, unlimited, and private.**

Data Knit joins CSV files locally using a visual VLOOKUP-style column mapper. Parsing, merging, previewing, and exporting all happen on your device — files are never uploaded.

**Try it free:** https://data-knit.pages.dev/

Need your Excel or CSV files cleaned or merged for you? Adrian offers custom data cleaning and merging on [Fiverr](https://es.fiverr.com/adrian_olmo/clean-your-messy-excel-or-csv-and-build-a-clear-tracker).

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white)

## Features

- **100% client-side processing** — no backend, accounts, or uploads.
- **Unlimited merges and exports** — no licenses, trials, or row charges.
- **Visual column mapping** — match columns between datasets and merge with one click.
- **Full CSV export** — download the complete merged dataset, not just the preview.
- **Live sample data** — try the app immediately with preloaded demo datasets.
- **Light/dark mode and English/Spanish UI** — built with native theme and i18n support.
- **Strict utility design** — flat surfaces, 1px borders, `rounded-md`, and high-contrast typography.

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Papa Parse
- react-i18next
- React Router

## Project Structure

```text
src/
├── App.tsx              # Routes and app shell
├── Landing.tsx          # Public landing page
├── MergerApp.tsx        # CSV upload, mapping, merge, preview and export
├── FileUpload.tsx       # Dropzone and parser state
├── ColumnMapper.tsx     # Column mapping controls
├── PreviewTable.tsx     # Merged data preview and export button
├── mergeCsv.ts          # Merge engine and CSV download
├── useCsvParser.ts      # Client-side CSV parser
├── sampleData.ts        # Deterministic sample datasets
├── DataFlowAnimation.tsx
├── i18n/                # English and Spanish dictionaries
└── index.css
```

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

### Production build

```bash
npm run build
npm run preview
```

The output is a static site in `dist/` and can be hosted on any static host.

## Privacy

All CSV parsing, merging, previewing, and downloading happen inside the browser. No data is sent to a server. No API keys or environment variables are required.
