# Aldar Robotics web app: house rules for Claude

Read README.md first for how the site is built.

## Every data change must reach the MCP endpoint too

The site's MCP endpoint (`/mcp`, code in `netlify/functions/mcp.mjs`) is how AI agents
(for example the Copilot agent) read this data. It reads the live data files on every
request, so plain value changes flow through on their own. New fields, statuses, flags or
ways of counting do not: the MCP ignores them until its code is updated, and agents then
report a different picture from the website.

So, whenever you change `data/fleet-data.js` or `data/construction-data.js`:

1. Run `node tools/check-mcp.mjs`. It runs the real MCP code against the local data and
   fails if a field or status is not handled, or if any total or per-deployment number
   differs from the data.
2. If it fails, or the change alters how the site counts or labels things, update
   `netlify/functions/mcp.mjs` (and the MCP section of README.md) in the same change so
   agents see what the website shows. Keep status wording identical to the website.
3. Never hard-code robot counts in prose fields such as `meta.source`; they go stale.
   Counts are calculated from the rows.
4. After publishing, call the live endpoint's `get_overview` and confirm its headline
   matches the website, and say so in your summary.

## Releasing

- Work on a branch, test visible changes in a browser at desktop (1440 and 1280 wide)
  and phone (390 wide) sizes, push the branch and wait for approval before publishing.
- Netlify publishes `main` automatically. Before publishing, bring in the latest `main`
  (merge, no force-push) and push a `rollback-before-<change>` branch at the current `main`.
- After publishing, check the live site (and the MCP endpoint for data changes).
