# Shopify Command Center Hero Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Recompose the Shopify hero as an interactive 42/58 command center with a live outcome rail.

**Architecture:** Preserve the existing simulator markup and switching engine, adding a semantic shell and live status fields around it. Scope new layout and animation rules to `#sh-hero` and extend the existing tab handler to synchronize outcome content.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Node built-in test runner

**Spec:** `docs/superpowers/specs/2026-12-05-shopify-command-center-hero-design.md`

## Global Constraints

- Preserve all current hero copy, links, modal triggers, and simulator panels.
- Add no runtime dependency.
- Keep keyboard, touch, narrow-screen, and reduced-motion behavior complete.
- Scope implementation to `Shopify.html` and `tests/shopify-page.test.mjs`.

## Review Focus

- Long tab labels must remain reachable on narrow screens through horizontal scrolling.
- Status updates must be announced without interrupting users.
- Rapid tab switching must not leave multiple panels visible.
- Reduced-motion users must receive immediate panel changes without transition animation.
- The enlarged simulator must not overflow the page at tablet widths.

---

### Task 1: Define command-center hero contracts

**Files:**
- Modify: `tests/shopify-page.test.mjs`

**Interfaces:**
- Consumes: `Shopify.html`
- Produces: assertions for command-center structure, live status rail, responsive tabs, and motion safety

- [ ] Add focused tests for the 42/58 layout, `.sh-command-status`, active module/outcome fields, horizontally scrollable mobile tabs, and reduced-motion panel behavior.
- [ ] Run `node --test tests/shopify-page.test.mjs` and confirm the new tests fail because the redesigned hero is absent.

### Task 2: Implement the command-center layout and synchronization

**Files:**
- Modify: `Shopify.html`
- Test: `tests/shopify-page.test.mjs`

**Interfaces:**
- Consumes: existing `simTabs`, `simPanels`, and `simCaptions`
- Produces: `.sh-hero-copy`, `.sh-sim-shell`, `#sh-command-module`, `#sh-command-outcome`, and `simOutcomes`

- [ ] Add the hero copy/simulator shell classes and accessible live status rail.
- [ ] Implement the 42/58 desktop layout, larger simulator, panel transition, and responsive horizontal tab rail.
- [ ] Extend tab switching to update module and outcome text from `simOutcomes`.
- [ ] Run `node --test tests/shopify-page.test.mjs` and confirm all focused tests pass.

### Task 3: Verify regressions

**Files:**
- Verify: `Shopify.html`
- Verify: `tests/*.test.mjs`

**Interfaces:**
- Consumes: completed hero
- Produces: fresh syntax and regression evidence

- [ ] Validate every inline script compiles.
- [ ] Run the focused suite and full project suite, reporting unrelated baseline failures separately.
