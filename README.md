# TORQ Gridiron

Waitlist site for TORQ Gridiron, a hosted online football GM game.

Static pages plus one small function, `api/join.js`, which takes waitlist signups.

- `npm install`, then `npm run build` writes the site to `dist/`. Open that through a local static server to view it.
- `npm test` runs the signup checks.
- The signup form only works on a Vercel deployment, because the bot check runs there.

## Signups

The page posts to `/api/join`. The function checks that the request came from this site and passed Vercel BotID (Basic), checks the email, and hands it to HubSpot. HubSpot's double opt-in then emails the person, and only confirmed contacts count toward the founder offer.

`HUBSPOT_FORM_ID` is the HubSpot form that signups go to. Keep it in Vercel's environment variables and out of this public repository. Until it is set, signups go to the original form.

Torq Font: Copyright 2027 Barry Flowers, TORQ Business Solutions.
