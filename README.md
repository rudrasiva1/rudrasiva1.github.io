# Siva Kumar Rudra: portfolio

Live site: https://rudrasiva1.github.io

A one-page portfolio with three interactive projects: an elevator configurator in 3D, a pizza order that goes from customer to till, and a small estimating worksheet. All figures in the examples are fictional.

Built with React, Vite, Three.js and plain CSS. The page is written as HTML at build time, the 3D models load afterwards, and browsers without 3D support get a flat version.

## Run it

You need Node.js 22.12 or newer.

```
npm install
npm run dev
```

`npm run build` creates the finished site in `dist`, and `npm run preview` shows it.

## Change it

```
src/data/profile.js     links, photo, contact form address, site address
src/data/content.js     experience, projects, skills, education
src/components/         one file per section, plus the project examples
src/three/              the building, elevator and pizza models
src/styles/site.css     colors, type and layout
public/resume/          the resume people download
public/images/          photo and screenshots
```

## Publishing

Every change to the `main` branch is built and published by `.github/workflows/deploy.yml`. In the repository, Settings, Pages, Source must be set to "GitHub Actions".
