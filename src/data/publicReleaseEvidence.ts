export const releaseEvidencePath = "/release-evidence";
export const releaseEvidenceDownload = "/data/public-release-evidence-2026-12-01.json";
export const releaseEvidenceDate = "2026-12-01";
export const releaseEvidence = [
  {
    "path": "/packages/ssot-registry/0.2.26.dev1",
    "name": "ssot-registry",
    "version": "0.2.26.dev1",
    "kind": "Python package",
    "summary": "Umbrella Python distribution for the SSOT Registry runtime and CLI.",
    "repository": "https://github.com/groupsum/ssot-registry",
    "revision": "8776cb8b4804829ebb49c89636e5857b9e2e355e",
    "tag": "ssot-registry==0.2.26.dev1",
    "wheel": [
      "ssot_registry-0.2.26.dev1-py3-none-any.whl",
      "02c927898b7231950b2aa2b47baf0aa464ca098a10832ddd85ae1019f09c4d06"
    ],
    "source": [
      "ssot_registry-0.2.26.dev1.tar.gz",
      "0805483a05552d30274b51ec02aa857b8341f3b924f6772a3ebe4cdca5b9f91f"
    ]
  },
  {
    "path": "/governance-packs/seo-aeo-aieo-governance-pack/0.2.0.dev2",
    "name": "seo-aeo-aieo-governance-pack",
    "version": "0.2.0.dev2",
    "kind": "Governance pack",
    "summary": "Installable ADR and SPEC documents for search visibility and discovery governance.",
    "repository": "https://github.com/groupsum/seo-aeo-aieo-governance-pack",
    "revision": "69b410a392db34f5f354b46039cbc096d08e00d6",
    "tag": "v0.2.0.dev2",
    "wheel": [
      "seo_aeo_aieo_governance_pack-0.2.0.dev2-py3-none-any.whl",
      "2468add109c4cebfd0109f37eaefefe8e5c9f0508b1608d51e80020577cdb0ba"
    ],
    "source": [
      "seo_aeo_aieo_governance_pack-0.2.0.dev2.tar.gz",
      "1cc79c2b4bb537899e57c96aaaee5a37446d1db8a1defa221d2b72fc6854eb9f"
    ]
  }
].map(({ wheel, source, ...release }) => ({
  ...release,
  artifactLicense: "Apache-2.0",
  sourceUrl: release.repository + "/commit/" + release.revision,
  publicationUrl: "https://pypi.org/project/" + release.name + "/" + release.version + "/",
  publicationMetadataUrl: "https://pypi.org/pypi/" + release.name + "/" + release.version + "/json",
  artifacts: [wheel, source].map(([filename, sha256]) => ({ filename, sha256 })),
}));
