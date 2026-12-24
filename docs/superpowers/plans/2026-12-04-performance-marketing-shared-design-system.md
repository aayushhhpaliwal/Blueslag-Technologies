# Performance Marketing Shared Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Normalize the performance-marketing page to the Blueslag master page's shared typography, header, footer, responsive, and interaction system.

**Architecture:** Keep the page standalone and preserve its `bsp-` content components. Compare the master tokens and chrome contracts directly, then apply focused overrides and markup corrections in the performance page with focused Node tests.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Node test runner

**Spec:** `docs/superpowers/specs/2026-12-04-performance-marketing-shared-design-system.md`

## Global Constraints

- `blueslag-wingify-inspired.html` is the master visual reference.
- Use Manrope for headings and DM Sans for body copy.
- Preserve all existing performance-page interactive tools.
- Keep keyboard, touch, mobile, and reduced-motion fallbacks.

## Review Focus

- Desktop mega-menu must remain usable by pointer and keyboard.
- Mobile navigation and nested Expertise menu must open and close independently.
- Shared heading sizes must not be overridden by old page-specific declarations.
- Pointer tilt must never trap focus or affect touch/reduced-motion users.
- Footer links and local hash targets must remain valid.

---

### Task 1: Lock the shared design contract in tests

**Files:**
- Modify: `tests/performance-marketing-page.test.mjs`
- Test: `tests/performance-marketing-page.test.mjs`

**Interfaces:**
- Consumes: Shared variables and component patterns from the master HTML.
- Produces: Assertions for typography, header/footer structure, mobile behavior, and interactive fallbacks.

- [ ] Add failing assertions for the master type scale, header/footer components, and navigation behavior.
- [ ] Run `node --test tests/performance-marketing-page.test.mjs` and confirm the new assertions fail for missing consistency contracts.
- [ ] Add assertions for valid scripts, balanced markup, unique IDs, focus behavior, and reduced-motion handling.

### Task 2: Normalize typography and shared component styling

**Files:**
- Modify: `blueslag-performance-marketing.html`
- Test: `tests/performance-marketing-page.test.mjs`

**Interfaces:**
- Consumes: Master variables `--heading-hero`, `--heading-section`, `--heading-card`, `--section-flow-space`, `--paper`, `--ink`, and `--blue`.
- Produces: Consistent page-wide type, spacing, button, and surface rules.

- [ ] Replace remaining page-local heading sizes and spacing values with shared tokens.
- [ ] Align buttons, focus outlines, cards, radii, and color usage with the master page.
- [ ] Run the focused test and confirm the typography/style assertions pass.

### Task 3: Complete shared header and footer behavior

**Files:**
- Modify: `blueslag-performance-marketing.html`
- Test: `tests/performance-marketing-page.test.mjs`

**Interfaces:**
- Consumes: Existing `.nav`, `.nav-inner`, `.navlinks`, `.navdrop`, `.footer`, and responsive patterns.
- Produces: Consistent desktop and mobile chrome for the performance page.

- [ ] Align header markup, menu states, CTA presentation, and breakpoint behavior with the master page.
- [ ] Align footer content hierarchy, spacing, links, and mobile layout with the master page.
- [ ] Verify Escape, outside-click, navigation-link closing, and nested mobile menu behavior.
- [ ] Run the focused test and confirm all header/footer assertions pass.

### Task 4: Verify interaction accessibility and page integrity

**Files:**
- Modify: `blueslag-performance-marketing.html`
- Test: `tests/performance-marketing-page.test.mjs`

**Interfaces:**
- Consumes: Existing interactive icons, cards, controls, and reduced-motion query.
- Produces: Keyboard-accessible motion with safe mobile and reduced-motion fallbacks.

- [ ] Ensure decorative elements are not unnecessarily focusable and interactive elements have visible focus states.
- [ ] Keep pointer tilt restricted to fine pointers and reset transforms on exit/blur.
- [ ] Run `node --test tests/performance-marketing-page.test.mjs` and require zero failures.
- [ ] Run `node --test tests/*.test.mjs`; report unrelated baseline failures separately.
- [ ] Inspect desktop and mobile rendering before making a visual-completion claim.
