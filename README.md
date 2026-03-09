# CSS Gradient Generator

A modern, responsive developer tool to create CSS gradients visually, preview them live, and copy ready-to-use CSS code.

## Project Description

This project helps developers generate both linear and radial gradients without manually writing CSS. You can tune colors, angle, gradient type, and reuse recent gradients from local history.

## Features

- Gradient type selector:
  - Linear Gradient
  - Radial Gradient
- Two required color pickers:
  - Color 1
  - Color 2
- Add extra colors dynamically (up to 5 total colors)
- Linear angle slider (0deg to 360deg) with live angle value
- Instant live preview when any control changes
- CSS code output in a code block
- `Copy CSS` button to copy full CSS property
- `Swap Colors` button for Color 1 and Color 2
- `Random Gradient` button for random colors
- Gradient history using `localStorage` (last 5 gradients, clickable to reuse)
- User-friendly status/error messages

## Error Handling

- Shows `Please select valid colors.` when inputs are invalid or missing
- Prevents broken/empty gradient output through validation checks
- Shows `No CSS code to copy.` if copy is clicked before generation
- Uses safe `try/catch` blocks to prevent app crashes on unexpected errors

## How to Run the Project

1. Open `dev-toolkit/CSS gradient genrator`.
2. Open `index.html` in a modern web browser.
3. Start adjusting controls to generate gradients.

No installation or build step is needed.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript (ES6)

## Screenshots

- Placeholder: Add screenshots of desktop and mobile preview here.
