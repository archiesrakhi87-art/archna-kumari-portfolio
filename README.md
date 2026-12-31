# Archna Kumari: portfolio

The source for https://archna-kumari-portfolio.vercel.app/, a static portfolio page showing my GenAI and AI automation projects.

- `public/index.html`: the page
- `public/assets/`: project screenshots and the downloadable resume
- `public/assets/css/`: shared styles (`tokens.css` colours and fonts, `base.css` layout, `motion.css` animations)
- `public/assets/js/`: small scripts (mobile menu, pause-motion toggle, count-up numbers, copy buttons, n8n canvases)
- `public/workflows/`: PunchPilot's four n8n workflows, cleaned with `tools/clean_workflows.py`
- `tools/content-check.py`: compares the pages' text, numbers and links with `main`
