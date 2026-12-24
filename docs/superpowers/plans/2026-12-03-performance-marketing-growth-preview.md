# Performance Marketing Growth Preview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display the supplied interactive revenue growth engine instead of an image when Performance Marketing is selected in the services showcase.

**Architecture:** Add a persistent growth-engine layer beside the existing image inside the preview media container. The current service switcher will toggle the two layers and their accessibility state using a declarative button data attribute; the growth engine initializes once and retains its interactions across tab changes.

**Tech Stack:** Standalone HTML, scoped CSS, vanilla JavaScript, Node built-in test runner

**Spec:** `docs/superpowers/specs/2026-12-03-performance-marketing-growth-preview-design.md`

## Global Constraints

- Modify only `blueslag-wingify-inspired.html` and `tests/blueslag-ui.test.mjs` for production and regression behavior.
- Preserve image previews for every service except Performance Marketing.
- Keep the growth data explicitly labeled as illustrative.
- Preserve reduced-motion and keyboard-accessible chart-point behavior.
- Do not add dependencies.

## Review Focus

- Switching away from Performance Marketing must restore the correct image and hide the interactive layer from accessibility APIs.
- Repeated hover, focus, and click activation must not duplicate chart points or event listeners.
- Mobile layout must fit the existing preview width without horizontal overflow.
- Currency and multiplication symbols must remain valid UTF-8 characters.
- Reduced-motion users must see final metric values without entrance animation.

---

### Task 1: Integrate the Growth Engine Preview

**Files:**
- Modify: `tests/blueslag-ui.test.mjs`
- Modify: `blueslag-wingify-inspired.html`

**Interfaces:**
- Consumes: `.showcase-service-button` data attributes and the existing `updatePreview(button)` function.
- Produces: `data-preview-type="growth"`, `[data-preview-growth]`, and deterministic image/growth layer visibility toggling.

- [ ] **Step 1: Write the failing regression test**

Add assertions that Performance Marketing declares the growth preview type; the preview contains the supplied revenue component and illustrative disclosure; the switcher toggles `hidden`, `aria-hidden`, and image source only for image-based services; and the embedded text uses `₹`, `×`, and `·` without mojibake.

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `node --test --test-name-pattern="services showcase" tests/blueslag-ui.test.mjs`

Expected: FAIL because the growth preview marker and DOM are absent.

- [ ] **Step 3: Implement the persistent growth preview layer**

Embed the supplied component inside `.service-showcase-image`, scope/adapt its CSS for the existing card dimensions, add `data-preview-type="growth"` to Performance Marketing, and update `updatePreview(button)` to switch media layers without recreating the component.

- [ ] **Step 4: Initialize the embedded interactions once**

Initialize chart coordinates, tooltips, metric counters, reduced-motion behavior, visibility-triggered animation, and fine-pointer depth for the single `[data-preview-growth]` root.

- [ ] **Step 5: Run focused and complete verification**

Run: `node --test --test-name-pattern="services showcase" tests/blueslag-ui.test.mjs`

Run: `node --test tests/blueslag-ui.test.mjs`

Run an inline-script parse check over `blueslag-wingify-inspired.html` using `node --check` on each extracted script body.

Expected: all tests and script parses pass with zero failures.
