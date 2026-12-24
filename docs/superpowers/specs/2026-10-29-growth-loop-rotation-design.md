# Growth Loop Rotation Design

## Intent

Add calm, continuous motion to the Blueslag Growth Loop so the circular process reads as an ongoing cycle without reducing card readability.

## Goals

- Rotate the dotted orbit and directional arrows clockwise behind the fixed cards.
- Give the blue glow bubbles subtle independent drift.
- Pause motion while the loop is hovered or contains keyboard focus.
- Disable all new motion for `prefers-reduced-motion: reduce`.
- Keep the current mobile card grid static.

## Non-goals

- Do not move or rotate the four process cards.
- Do not rotate the central Blueslag badge.
- Do not change copy, layout, selection behavior, or navigation targets.

## Approach

Use scoped CSS keyframes on a new decorative orbit-motion wrapper. The wrapper contains the dotted orbit and arrows, allowing them to rotate together without changing card positions. Keep the glow bubbles outside that wrapper and animate them with a separate drift keyframe. Pause both animations through `:hover` and `:focus-within`, and disable them in the existing reduced-motion media query. On screens up to 590px wide, disable the decorative animation because the cards switch to a static grid.

## Alternatives considered

- Move all cards around the circle: rejected because card text becomes harder to track and responsive overlap risk increases.
- Rotate only the dotted border: rejected because the directional arrows would no longer communicate a coordinated cycle.

