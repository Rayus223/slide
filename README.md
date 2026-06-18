# Ad Hub Nepal Interactive Pitch Presentation

Premium animated HTML startup pitch deck for **AD HUB NEPAL**.

## Files

- `index.html` - 10-slide presentation structure, presenter notes, modals, controls
- `styles.css` - visual design, responsive 16:9 stage, image fallbacks, reduced-motion support
- `script.js` - navigation, slide replay animations, projection scenarios, presenter mode
- `assets/` - replaceable JPG asset hooks, asset notes, and local GSAP fallback

## Run

Open `index.html` directly in a browser, or serve the folder with any static server.

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Controls

- Arrow keys, spacebar, mouse wheel, and swipe gestures move through the deck.
- The roadmap slide has four internal steps before advancing.
- Top-right controls open the overview, presenter notes, restart, and fullscreen.
- Slide 9 includes editable projection scenario controls.
- Slide 10 opens a contact modal from the final call-to-action.

## Content Notes

The deck intentionally uses cautious language such as "we are developing", "illustrative projection", and "future opportunity markets". The projection slide is assumption-based and should be replaced with verified pricing, acquisition, and retention assumptions before investor use.

The opening market reference is framed as approximate. WPP Media's 2025 forecast places global advertising revenue around $1.08T with pure-play digital at 73.2%, implying roughly $790B digital advertising revenue. The B2B conversion benchmark is presented as a general reference, not as Ad Hub Nepal data.

Sources used for the source labels:

- WPP Media, 2025 Mid-Year Global Advertising Forecast: https://www.wppmedia.com/thought-leadership/research-business-intelligence/tyny-midyear-2025-research
- WPP Media, 2025 forecast update: https://www.wppmedia.com/news/tyny-midyear-2025
- HubSpot marketing statistics benchmark reference: https://www.hubspot.com/marketing-statistics

## Image Replacement

Replace files in `assets/` using the filenames listed in `assets/README.md`. The `how-it-started.jpg` image is designed as the easiest founder/team origin photograph swap.
