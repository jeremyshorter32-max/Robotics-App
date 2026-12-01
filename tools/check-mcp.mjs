// Checks that the MCP endpoint (netlify/functions/mcp.mjs) reports the data files correctly.
// Run after ANY change to data/fleet-data.js or data/construction-data.js, before pushing:
//
//   node tools/check-mcp.mjs
//
// It runs the real MCP code against the local data files (no server, no network) and fails if:
//   - a deployment row, asset or district has a field the MCP does not know about
//     (add it to mcp.mjs, or to the lists below if agents genuinely don't need it);
//   - a row uses a status the MCP has no label for;
//   - the MCP's robot totals or per-deployment numbers differ from the data;
//   - the source line hard-codes a robot count (it goes stale; counts are calculated).
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = "http://mcp-check.local";

// Fields the MCP exposes, maps or deliberately leaves out. A field missing from here = a failure.
const ROW_FIELDS = new Set([
  "id", "category", "use_case", "robot_type", "vendor", "model", "units", "status", "tracker_status", "stage",
  "asset_id", "owner", "entity", "funded_by", "description", "next_steps",
  "update",           // -> latest_update
  "videos",           // -> media
  "pending_approval", // -> status "awaiting_approval"
  "specialist",       // -> robot_group
  "poc_year", "poc_cost", "innovation_field", // construction trials
  "init",             // reference only (same tracker item at several sites); not needed by agents
]);
const ASSET_FIELDS = new Set(["id", "name", "short", "district_id", "asset_type", "lat", "lng", "coord_approx", "label_side"]);
const DISTRICT_FIELDS = new Set(["id", "name", "centroid", "geometry", "badge_align", "remote", "zone", "source"]); // source = map boundary attribution only
const STATUSES = new Set(["deployed", "pilot", "planned"]);

// Serve the local repo to the MCP code in place of the live site.
globalThis.fetch = async (url) => {
  const u = new URL(url);
  try { return new Response(await readFile(path.join(ROOT, decodeURIComponent(u.pathname)), "utf8"), { status: 200 }); }
  catch { return new Response("not found", { status: 404 }); }
};
const { default: handler } = await import(path.join(ROOT, "netlify/functions/mcp.mjs"));
const call = async (name, args = {}) => {
  const res = await handler(new Request(ORIGIN + "/mcp", {
    method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
  }));
  const j = await res.json();
  if (j.error || j.result?.isError) throw new Error(`${name} failed: ${JSON.stringify(j.error || j.result)}`);
  return JSON.parse(j.result.content[0].text);
};
const load = async (file, global) => {
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(await readFile(path.join(ROOT, file), "utf8"), ctx);
  return ctx.window[global];
};

const problems = [], notes = [];
const fail = (m) => problems.push(m);
const sum = (rows) => rows.reduce((n, r) => n + (Number(r.units) || 0), 0);

const layers = [
  { id: "operations", data: await load("data/fleet-data.js", "FLEET_DATA") },
  { id: "construction", data: await load("data/construction-data.js", "CONSTRUCTION_DATA") },
];
for (const { id, data } of layers) {
  for (const r of data.fleet) {
    for (const k of Object.keys(r)) if (!ROW_FIELDS.has(k)) fail(`${id} row ${r.id}: field "${k}" is not handled by the MCP`);
    if (!STATUSES.has(r.status)) fail(`${id} row ${r.id}: status "${r.status}" has no MCP label`);
  }
  for (const a of data.assets) for (const k of Object.keys(a)) if (!ASSET_FIELDS.has(k)) fail(`${id} asset ${a.id}: field "${k}" is not handled by the MCP`);
  for (const d of data.districts) for (const k of Object.keys(d)) if (!DISTRICT_FIELDS.has(k)) fail(`${id} district ${d.id}: field "${k}" is not handled by the MCP`);
}

const ops = layers[0].data.fleet;
const o = await call("get_overview");
const h = o.headline || {};
const expect = (label, got, want) => { if (got !== want) fail(`get_overview ${label}: MCP says ${got}, data says ${want}`); };
expect("headline.robots", h.robots, sum(ops));
expect("cleaning_core.robots", h.cleaning_core?.robots, sum(ops.filter((r) => !r.specialist)));
expect("specialist.robots", h.specialist?.robots, sum(ops.filter((r) => r.specialist)));
expect("robots awaiting approval", h.robots_by_status?.["On site, awaiting approval"] || 0, sum(ops.filter((r) => r.pending_approval)));
expect("operations deployments", o.by_layer?.operations?.deployments, ops.length);
expect("construction deployments", o.by_layer?.construction?.deployments, layers[1].data.fleet.length);
if (/\b\d{2,}\s+robots\b/i.test(o.source || "")) fail(`source line hard-codes a robot count: "${o.source}"`);

const list = await call("list_deployments");
const byId = new Map((list.deployments || list.results || list).map((d) => [d.layer + "|" + d.id, d]));
for (const { id, data } of layers) for (const r of data.fleet) {
  const d = byId.get(id + "|" + r.id);
  if (!d) { fail(`${id} row ${r.id} is missing from list_deployments`); continue; }
  if ((d.units ?? null) !== (r.units ?? null)) fail(`${id} row ${r.id}: units ${d.units} in MCP, ${r.units} in data`);
  const st = r.pending_approval ? "awaiting_approval" : r.status;
  if (d.status !== st) fail(`${id} row ${r.id}: status ${d.status} in MCP, ${st} in data`);
}

notes.push(`${h.robots} robots (cleaning core ${h.cleaning_core?.robots}, specialist ${h.specialist?.robots}); ${o.totals?.deployments} deployments across ${layers.length} layers`);
if (problems.length) {
  console.error("MCP check FAILED:\n  - " + problems.join("\n  - "));
  console.error("\nUpdate netlify/functions/mcp.mjs (and README's MCP section) so agents get the same picture as the site.");
  process.exit(1);
}
console.log("MCP check OK: " + notes.join("; "));
