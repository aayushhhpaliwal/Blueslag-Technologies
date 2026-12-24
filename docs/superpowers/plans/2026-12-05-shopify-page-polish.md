# Shopify Page Professional Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `Shopify.html` more interactive and professional without replacing its existing content or demos.

**Architecture:** Add a scoped CSS polish layer and a small progressive-enhancement script inside the existing standalone file. Validate structure and behavior contracts with a focused Node test that reads the HTML source.

**Tech Stack:** HTML, CSS, vanilla JavaScript, existing GSAP/ScrollTrigger integration, Node built-in test runner

**Spec:** `docs/superpowers/specs/2026-12-05-shopify-page-polish-design.md`

## Global Constraints

- Preserve existing sections, copy, links, forms, and commerce-demo behavior.
- Add no new runtime dependency.
- All motion must respect `prefers-reduced-motion`.
- Enhancements must remain usable on touch, keyboard, narrow screens, and without GSAP.

## Review Focus

- Capability filters with zero matches must announce a useful result.
- Pointer depth must not run for coarse pointers or reduced-motion users.
- Escape must close both navigation layers and the contact dialog.
- Modal focus must enter on open and return to the triggering control on close.
- Arrow keys must navigate hero simulator tabs without breaking click behavior.

---

### Task 1: Lock the polish contracts with focused tests

**Files:**
- Create: `tests/shopify-page.test.mjs`
- Test: `tests/shopify-page.test.mjs`

**Interfaces:**
- Consumes: source markup in `Shopify.html`
- Produces: structural assertions for styling, accessibility, and progressive enhancement hooks

- [ ] Write tests for the scoped polish layer, live capability count, pointer-depth guards, keyboard tab navigation, modal focus restoration, and reduced-motion rules.
- [ ] Run `node --test tests/shopify-page.test.mjs` and confirm the new assertions fail because the enhancements are absent.

### Task 2: Implement the visual and interaction polish layer

**Files:**
- Modify: `Shopify.html`
- Test: `tests/shopify-page.test.mjs`

**Interfaces:**
- Consumes: existing `.sh-*`, navigation, modal, and reveal elements
- Produces: `#sh-cap-results`, `[data-sh-depth]`, keyboard navigation, and professional-polish CSS

- [ ] Add the scoped CSS layer for refined backgrounds, cards, active states, micro-interactions, responsive behavior, and reduced-motion fallback.
- [ ] Add the results status element and update it from the existing capability filter/search state.
- [ ] Add guarded pointer-depth behavior and keyboard navigation for simulator tabs.
- [ ] Complete navigation Escape behavior and modal focus entry/restoration.
- [ ] Run `node --test tests/shopify-page.test.mjs` and confirm all focused tests pass.

### Task 3: Regression verification

**Files:**
- Verify: `Shopify.html`
- Verify: `tests/*.test.mjs`

**Interfaces:**
- Consumes: completed standalone page
- Produces: fresh verification evidence

- [ ] Run `node --test tests/*.test.mjs` and report any unrelated baseline failures explicitly.
- [ ] Run a JavaScript syntax extraction check for inline scripts in `Shopify.html`.
- [ ] Review the final diff and confirm changes remain scoped to the requested page, tests, and planning documents.
