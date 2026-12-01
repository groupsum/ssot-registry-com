import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { buildJsonLdGraph } from "@mdwrk/structured-data";

const publicDir = resolve("public");
const distDir = resolve("dist");
const requiredArtifacts = [
  "favicon.png",
  "ssot-registry-mark.png",
  "og-image.png",
  "sitemap.xml",
  "sitemap-core.xml",
  "sitemap-workflows.xml",
  "sitemap-packages.xml",
  "sitemap-proof-chain.xml",
  "sitemap-governance-packs.xml",
  "sitemap-registry.xml",
  "sitemap-metadata.xml",
  "sitemap-plugins.xml",
  "sitemap.xsl",
  "robots.txt",
];

for (const artifact of requiredArtifacts) {
  const publicPath = resolve(publicDir, artifact);
  const distPath = resolve(distDir, artifact);
  assert.ok(existsSync(publicPath), `${artifact} must exist in public/`);
  assert.ok(existsSync(distPath), `${artifact} must exist in dist/ for production serving`);
  assert.ok(statSync(publicPath).size > 0, `${artifact} public artifact must be non-empty`);
  assert.ok(statSync(distPath).size > 0, `${artifact} dist artifact must be non-empty`);
}

const builtIndex = readFileSync(resolve(distDir, "index.html"), "utf8");
assert.match(builtIndex, /<link rel="icon" href="\/favicon\.png" type="image\/png" sizes="48x48"\s*\/>/);
assert.match(builtIndex, /<link rel="canonical" href="https:\/\/ssot-registry\.com\/"\s*\/>/);
assert.match(builtIndex, /<meta property="og:image" content="https:\/\/ssot-registry\.com\/og-image\.png"\s*\/>/);
assert.match(builtIndex, /<meta property="og:image:width" content="1200"\s*\/>/);
assert.match(builtIndex, /<meta property="og:image:height" content="630"\s*\/>/);
assert.match(builtIndex, /<meta name="twitter:card" content="summary_large_image"\s*\/>/);

const ogImage = readFileSync(resolve(publicDir, "og-image.png"));
assert.equal(ogImage.readUInt32BE(16), 1200, "Open Graph image must be 1200px wide");
assert.equal(ogImage.readUInt32BE(20), 630, "Open Graph image must be 630px tall");

const sitemap = readFileSync(resolve(publicDir, "sitemap.xml"), "utf8");
const robots = readFileSync(resolve(publicDir, "robots.txt"), "utf8");
assert.match(sitemap, /<sitemapindex/);
assert.match(robots, /Sitemap: https:\/\/ssot-registry\.com\/sitemap\.xml/);

const publicIndex = JSON.parse(readFileSync(resolve(distDir, "content-index.json"), "utf8"));
const aggregate = JSON.parse(readFileSync(resolve(distDir, "structured-data-graph.json"), "utf8"));
const ids = new Set(aggregate["@graph"].map((node) => node["@id"]));
const llms = readFileSync(resolve(distDir, "llms.txt"), "utf8");
const corpus = readFileSync(resolve(distDir, "llms-full.txt"), "utf8");
const evidence = JSON.parse(readFileSync(resolve(distDir, "data/public-release-evidence-2026-12-01.json"), "utf8"));
assert.equal(evidence.records.length, 2);
assert.match(readFileSync(resolve(distDir, "sitemap.xml"), "utf8"), /sitemap-release-evidence\.xml/);
for (const record of evidence.records) {
  assert.match(record.revision, /^[a-f0-9]{40}$/);
  assert.ok(ids.has(record.url + "#release"));
  assert.ok(record.artifacts.every(({ sha256 }) => /^[a-f0-9]{64}$/.test(sha256)));
}
assert.ok(ids.has("https://ssot-registry.com/release-evidence#dataset"));
for (const { url } of publicIndex.pages) {
  const { pathname } = new URL(url);
  const html = readFileSync(resolve(distDir, "." + pathname, "index.html"), "utf8");
  assert.ok(html.includes('<link rel="canonical" href="' + url + '" />'), url);
  assert.ok(html.includes('<meta property="og:url" content="' + url + '" />'), url);
  assert.ok(ids.has(url + "#webpage"), url);
  assert.ok(llms.includes("(" + url + ")") && corpus.includes("Source: " + url), url);
}

for (const artifact of requiredArtifacts.filter((name) => name.startsWith("sitemap-") && name.endsWith(".xml"))) {
  assert.match(sitemap, new RegExp(`<loc>https://ssot-registry\\.com/${artifact}</loc>`));
}

const routeAssertions = {
  "sitemap-core.xml": ["/"],
  "sitemap-workflows.xml": ["/workflows"],
  "sitemap-packages.xml": ["/packages"],
  "sitemap-proof-chain.xml": ["/proof-chain"],
  "sitemap-governance-packs.xml": ["/governance-packs", "/governance-packs/seo-aeo-aieo-governance-pack"],
  "sitemap-registry.xml": ["/registry-browser"],
  "sitemap-metadata.xml": ["/metadata-hub"],
  "sitemap-plugins.xml": ["/plugins", "/plugin/ssot-cli-codex"],
};

for (const [artifact, routes] of Object.entries(routeAssertions)) {
  const sitemapBody = readFileSync(resolve(publicDir, artifact), "utf8");
  assert.match(sitemapBody, /<urlset/);
  for (const route of routes) {
    const url = route === "/" ? "https://ssot-registry.com/" : `https://ssot-registry.com${route}`;
    assert.match(sitemapBody, new RegExp(`<loc>${url}</loc>`));
  }
}

const registryGraph = buildJsonLdGraph(
  {
    product: {
      name: "SSOT Registry",
      canonicalUrl: "https://ssot-registry.com",
      description: "The Single Source of Truth Registry documentation platform",
    },
  },
  {
    title: "Registry Browser",
    description: "Explore the SSOT Registry.",
    h1: "Registry Browser",
    canonicalUrl: "https://ssot-registry.com/registry-browser",
    breadcrumbs: [{ label: "Home", href: "/" }],
    faq: [],
  },
);

assert.ok(
  !registryGraph.some((node) => node["@type"] === "SoftwareApplication" || node["@type"] === "Product"),
  "default site graphs must not infer Google commercial entities from site.product",
);
