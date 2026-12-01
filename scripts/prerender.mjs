import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { origin, render, metadata, releaseEvidence, releaseEvidenceDate, releaseEvidenceDownload, releaseEvidencePath } from "../dist-server/entry-server.js";

const template = await readFile("dist/index.html", "utf8");
const root = await readFile("dist/sitemap.xml", "utf8");
const targets = new Set();
const locations = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
for (const map of locations(root)) {
  if (map.origin !== origin) throw new Error("Foreign sitemap: " + map);
  const leaf = await readFile("dist" + map.pathname, "utf8");
  for (const page of locations(leaf)) {
    if (page.origin !== origin || targets.has(page.pathname)) throw new Error("Invalid sitemap URL: " + page);
    targets.add(page.pathname);
  }
}
const versionedRoutes = [releaseEvidencePath, ...releaseEvidence.map((entry) => entry.path)];
for (const route of versionedRoutes) {
  if (targets.has(route)) throw new Error("Duplicate versioned release route " + route);
  targets.add(route);
}
const releaseMap = "/sitemap-release-evidence.xml";
await writeFile("dist" + releaseMap, '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  versionedRoutes.map((route) => "  <url><loc>" + origin + route + "</loc></url>").join("\n") + "\n</urlset>\n");
await writeFile("dist/sitemap.xml", root.replace("</sitemapindex>",
  "  <sitemap><loc>" + origin + releaseMap + "</loc></sitemap>\n</sitemapindex>"));

const index = ["# SSOT Registry", "", "> Repository-native proof for software releases.", ""];
const corpus = ["# SSOT Registry public website"];
const records = [];
const graphs = [];
const escape = (value) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
for (const path of targets) {
  const page = metadata(path);
  if (!page) throw new Error("Missing metadata for sitemap URL " + path);
  const { name, title, description, url, graph } = page;
  const body = render(path);
  const main = body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  if (!main) throw new Error("Missing public page content for " + path);
  const head = '<script id="ssot-page-graph" type="application/ld+json">' + JSON.stringify(graph).replaceAll("<", "\\u003c") + "</script>";
  const html = template
    .replace(/<title>[^<]*<\/title>/, () => "<title>" + escape(title) + "</title>")
    .replace(/<link rel="canonical"[^>]*>/, () => '<link rel="canonical" href="' + escape(url) + '" />')
    .replace(/(<meta\s+(?:name|property)=")(description|og:title|og:description|og:url|twitter:title|twitter:description)("\s+content=")[^"]*(")/g,
      (_, prefix, key, middle, suffix) => prefix + key + middle + escape(key.endsWith("title") ? title : key === "og:url" ? url : description) + suffix)
    .replace("</head>", () => head + "</head>")
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
  const output = "dist" + (path === "/" ? "" : path) + "/index.html";
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, html);
  records.push({ url, name, title, description });
  graphs.push(...graph["@graph"]);
  index.push("- [" + name + "](" + url + "): " + description);
  const plain = main.replace(/<\/(?:p|h[1-6]|div|li|pre|section)>/g, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|#x27|nbsp);/g, (_, key) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", "#x27": "'", nbsp: " " })[key])
    .split("\n").map((line) => line.trim().replace(/\s+/g, " ")).filter(Boolean).join("\n\n");
  corpus.push("## " + name, "Source: " + url, plain);
}
index.push("", "- [Full public corpus](" + origin + "/llms-full.txt)", "- [Public content index](" + origin + "/content-index.json)");
await writeFile("dist/llms.txt", index.join("\n") + "\n");
await writeFile("dist/llms-full.txt", corpus.join("\n\n") + "\n");
const toJson = (value) => JSON.stringify(value, null, 2) + "\n";
await writeFile("dist/content-index.json", toJson({ origin, pages: records }));
await writeFile("dist/semantic-index.json", toJson({ origin, pages: records.map(({ url, name, description }) => ({ url, name, description, graphId: url + "#webpage" })) }));
const unique = [...new Map(graphs.map((node) => [node["@id"] || JSON.stringify(node), node])).values()];
await writeFile("dist/structured-data-graph.json", toJson({ "@context": "https://schema.org", "@graph": unique }));
await mkdir(dirname("dist" + releaseEvidenceDownload), { recursive: true });
await writeFile("dist" + releaseEvidenceDownload, toJson({
  name: "SSOT Registry public release evidence",
  version: releaseEvidenceDate,
  provenance: "Public Git tag revisions and PyPI JSON release metadata",
  records: releaseEvidence.map((entry) => ({ ...entry, url: origin + entry.path })),
}));
console.log("Verified " + targets.size + " rendered public SSOT Registry routes");
