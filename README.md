# Dearly Noted

Build a cozy, aesthetic, vintage-paper digital letter and greeting card web app called "Dearly Noted" with the subtle tagline "Little letters, sealed with warmth" (no user login or account required).

Aesthetic & Design:

Warm, tactile, nostalgic stationery aesthetic using soft cream, warm beige, kraft paper brown, and deep espresso ink (#3B2F2F) instead of harsh black.

Mobile-first, clean, centered layout with smooth, gentle animations.

Screen 1: Create & Customize a Letter (Homepage)

A clean editor where the user writes a digital letter with a "To:", "Message", and "From:" field.

Style customizer toolbar allowing the user to pick:

Paper background (Aged Parchment, Lined Notebook, Pressed Floral, or Dark Charcoal).

Font style (Vintage Typewriter, Romantic Cursive, or Classic Serif).

Wax seal color (Crimson Red, Antique Gold, Forest Green, or Dusty Rose).

Optional interactive toggle: "Add a subtle 'Scratch to Reveal' box at the bottom for a secret message."

A "Seal & Create Link" button. When clicked, save the letter data to a database/local storage with a unique ID and display a modal with a copyable shareable link (e.g., /letter/[unique-id]) and a "Preview Card" button.

Screen 2: Open Envelope & Read (/letter/[unique-id])

When the recipient opens the link, display a realistic textured kraft-paper envelope centered on the screen with their name written on the front and the chosen wax seal in the middle.

Include a subtle prompt: "Tap the wax seal to open."

When tapped, animate the wax seal breaking, the envelope flap opening, and the letter smoothly sliding up onto the screen.

Display the customized letter with the chosen paper, font, and optional scratch-off secret message.

At the very bottom of the page, include a subtle, aesthetic button that says: "Write a letter back" which links back to the homepage.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://dearly-noted.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3e08d99c-3933-4c6f-a0a2-0f7d8672fbe0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
