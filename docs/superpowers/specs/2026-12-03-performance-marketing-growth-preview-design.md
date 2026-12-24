# Performance Marketing Growth Preview Design

## Intent

Replace the Performance Marketing service preview image in `blueslag-wingify-inspired.html` with the supplied interactive Blueslag Revenue Growth Engine so the tab demonstrates performance outcomes instead of showing generic stock photography.

## Scope

- Keep the existing service list, sticky preview card, title, description, and tag behavior.
- Show the growth engine only when Performance Marketing is active.
- Keep image previews for Shopify Development, Meta Ads, SEO & CRO, AI Content & UGC, and Store Maintenance.
- Preserve the snippet's chart, counters, tooltip, pointer depth, responsive layout, accessibility labels, illustrative-data disclosure, and reduced-motion behavior.
- Scope all integration CSS and JavaScript to `#service-showcase` and initialize the growth engine once.

## Approach

Use two persistent media layers inside the existing preview area: the current image and one embedded growth-engine component. The service switcher toggles the active layer based on a `data-preview-type="growth"` marker on Performance Marketing. This avoids rebuilding interactive DOM on every hover/focus and preserves component state.

## Alternatives Considered

- Rebuild the preview media with `innerHTML` on every tab change: rejected because it repeatedly destroys listeners and animation state.
- Create a separate preview card for Performance Marketing: rejected because it duplicates layout and live-region state.

## Validation

Add focused static regression assertions for the marker, embedded component, layer switching, accessible visibility state, correct currency symbols, and removal of the Performance Marketing image dependency. Run the complete Node test suite and parse every inline script.
