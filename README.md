# Travel thing


Showcase of Claude and Claude Design. 

A static React + Vite app that prints A8 (52 × 74 mm) luggage tags. All data stays in the browser.

- Four templates, up to three "if found" languages, optional phone, email and note
- Optional QR code containing the contact card (vCard), generated locally
- Text grows or shrinks to fill the card, so long names and addresses stay readable
- Prints on A4 (1–9 tags per page) or A6 (one tag), with cut lines

```sh
pnpm install
pnpm dev
```

## First prompt

First of all, the user journey. I am a traveler to hotels, Airbnb, etc. I travel mostly by flight or train. So I don't have my lugage with me. If I lose my luggage, I want to have my address printed it on it. I have a holder   
for cards attached to the suitcase handle. I think it is format a8. It should be a simple website, best with react and vite, no server. I want to basically have a way to generate these labels with a form that the user can put  
their values in. After being done, they can click on 'generate' and automatically have a nice card A8 format with a clear address. Possibly you have a great idea what else to put there, but of course the text should be large  
enought that everyone can read something and possibly send the luggage there. Should be configurable, so I can put an email or a phone number there, but it should not be a must. 


## Answer by Claude Design: 

Looking at this, I can see exactly what you mean — the layout works but the design is anonymous, and the preview (the actual product!) is tiny and lifeless. The luggage tag itself should be the hero of the page, not an afterthought.

Let me plan this out and build something much more polished.
