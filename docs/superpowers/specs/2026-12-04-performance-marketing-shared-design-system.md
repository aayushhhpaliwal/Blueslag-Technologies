# Performance Marketing Shared Design System

## Intent

Make `blueslag-performance-marketing.html` feel like a first-party page of the complete Blueslag website by treating `blueslag-wingify-inspired.html` as the master design system.

## Goals

- Reuse the master page's Manrope heading and DM Sans body typography.
- Reuse its responsive heading, section-spacing, color, button, header, and footer conventions.
- Keep the performance-marketing storytelling content and interactive tools.
- Keep hover, focus, touch, mobile-navigation, and reduced-motion behavior accessible.

## Non-goals

- Do not redesign the master landing page.
- Do not introduce another framework or external UI dependency.
- Do not remove the performance page's funnel, testing, scaling, UGC, or voice-preview interactions.

## Chosen approach

Use the existing standalone performance page and normalize its shared tokens and chrome against the master page. Retain page-specific `bsp-` classes for the content experience while using the same values and behavior contracts as the master. This avoids coupling the page to runtime extraction from another HTML file while keeping the website visually consistent.

## Constraints

- The deliverable remains one standalone HTML file.
- Shared styles come from `blueslag-wingify-inspired.html`.
- Responsive behavior must cover desktop, tablet, and mobile.
- Initial content remains visible when animation APIs fail or reduced motion is enabled.

