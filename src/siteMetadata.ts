import { breadcrumbListSchema, jsonLdGraph, organizationNode, softwareSourceCodeNode, webSiteSchema } from "@mdwrk/structured-data";
import { governancePacksData } from "./data/governancePacksData";
import { pluginsList } from "./data/pluginsData";
import { releaseEvidence, releaseEvidenceDate, releaseEvidenceDownload, releaseEvidencePath } from "./data/publicReleaseEvidence";

export const origin = "https://ssot-registry.com";
export const sections: Record<string, [string, string]> = {
  "/contact": ["Contact Us", "Send the SSOT Registry team a message."],
  "/": ["SSOT Registry", "Keep decisions, specifications, claims, tests, evidence, boundaries, and releases in one repository-native source of truth."],
  "/workflows": ["Workflows", "Follow repository-native workflows for decisions, implementation, evidence, and releases."],
  "/packages": ["Packages", "Explore the SSOT Registry CLI and related packages."],
  "/proof-chain": ["Proof Chain", "Trace how features, claims, tests, and evidence support a release."],
  "/governance-packs": ["Governance Packs", "Browse reusable repository governance packs and their specifications."],
  "/registry-browser": ["Registry Browser", "Explore the documented SSOT Registry example and its entity types."],
  "/metadata-hub": ["Metadata Hub", "Find schemas and metadata references for SSOT Registry."],
  "/plugins": ["Plugins", "Browse development tool and MCP integrations for SSOT Registry."],
};
for (const pack of Object.values(governancePacksData)) {
  sections["/governance-packs/" + pack.slug] = [pack.name, pack.description];
}
for (const plugin of pluginsList) {
  sections["/plugin/" + plugin.slug] = [plugin.displayName, plugin.description];
}
sections[releaseEvidencePath] = ["Public Release Evidence", "Download a versioned catalog of published SSOT package releases, source revisions, and PyPI artifact digests."];
for (const release of releaseEvidence) {
  sections[release.path] = [release.name + " " + release.version, release.summary];
}

export function metadata(path: string) {
  const section = sections[path];
  if (!section) return null;
  const [name, description] = section;
  const title = path === "/" ? "SSOT Registry — Prove Every Release" : name + " | SSOT Registry";
  const url = origin + path;
  const root = origin + "/";
  const nodes = [
    organizationNode({ id: root + "#organization", name: "SSOT Registry", url: root }),
    webSiteSchema({ id: root + "#website", name: "SSOT Registry", url: root }),
    { "@type": path === "/contact" ? "ContactPage" : "WebPage", "@id": url + "#webpage", url, name: title, description, isPartOf: { "@id": root + "#website" } },
  ];
  if (path !== "/") {
    nodes.push(breadcrumbListSchema({ id: url + "#breadcrumbs", items: [{ label: "Home", href: root }, { label: name, href: url }] }));
  }
  const pack = governancePacksData[path.slice("/governance-packs/".length)];
  if (path.startsWith("/governance-packs/") && pack) {
    nodes.push(softwareSourceCodeNode({ id: url + "#source", name, description, url, codeRepository: pack.ghRepo, version: pack.metadata.version }));
  }
  const release = releaseEvidence.find((entry) => entry.path === path);
  if (release) {
    nodes.push({
      "@type": "CreativeWork", "@id": url + "#release", name, description, url, version: release.version,
      identifier: release.revision, isBasedOn: [release.sourceUrl, release.publicationUrl],
      mainEntityOfPage: { "@id": url + "#webpage" },
    });
  }
  if (path === releaseEvidencePath) {
    const catalogId = url + "#catalog";
    const datasetId = url + "#dataset";
    nodes.push(
      { "@type": "DataCatalog", "@id": catalogId, name, description, url, dataset: { "@id": datasetId } },
      {
        "@type": "Dataset", "@id": datasetId, name, description, url, version: releaseEvidenceDate,
        creator: { "@id": root + "#organization" }, includedInDataCatalog: { "@id": catalogId },
        distribution: { "@type": "DataDownload", contentUrl: origin + releaseEvidenceDownload, encodingFormat: "application/json" },
        citation: releaseEvidence.map((entry) => entry.publicationMetadataUrl),
      },
    );
  }
  const graph = jsonLdGraph(nodes);
  return { name, title, description, url, graph };
}
