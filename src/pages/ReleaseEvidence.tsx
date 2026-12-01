import { Link, useLocation } from "react-router-dom";
import { releaseEvidence, releaseEvidenceDate, releaseEvidenceDownload, releaseEvidencePath } from "../data/publicReleaseEvidence";

export default function ReleaseEvidence() {
  const { pathname } = useLocation();
  const release = releaseEvidence.find((entry) => entry.path === pathname.replace(/\/$/, ""));
  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {release ? (
        <>
          <Link className="underline" to={releaseEvidencePath}>Public release evidence</Link>
          <h1 className="mt-5 text-3xl font-bold">{release.name} {release.version}</h1>
          <p className="mt-4">{release.summary}</p>
          <dl className="mt-6 grid gap-3">
            <div><dt className="font-bold">Release tag</dt><dd>{release.tag}</dd></div>
            <div><dt className="font-bold">Source revision</dt><dd className="break-all"><a className="underline" href={release.sourceUrl}>{release.revision}</a></dd></div>
            <div><dt className="font-bold">Publication evidence</dt><dd><a className="underline" href={release.publicationUrl}>PyPI release</a> · <a className="underline" href={release.publicationMetadataUrl}>PyPI release metadata</a></dd></div>
            <div><dt className="font-bold">Artifact license</dt><dd>{release.artifactLicense}</dd></div>
          </dl>
          <h2 className="mt-8 text-xl font-bold">Published artifact SHA-256 digests</h2>
          <ul className="mt-4 space-y-4">
            {release.artifacts.map(({ filename, sha256 }) => <li key={filename}><strong>{filename}</strong><br/><code className="break-all">{sha256}</code></li>)}
          </ul>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold">Public release evidence</h1>
          <p className="mt-4">Versioned package and governance pack evidence collected on {releaseEvidenceDate}. Each record links a public Git tag revision and the matching published PyPI release and artifact digests.</p>
          <ul className="mt-6 space-y-3">
            {releaseEvidence.map(({ path, name, version, kind }) => <li key={path}><Link className="underline" to={path}>{name} {version}</Link> · {kind}</li>)}
          </ul>
          <p className="mt-6"><a className="underline" href={releaseEvidenceDownload}>Download the versioned release evidence dataset (JSON)</a></p>
        </>
      )}
    </article>
  );
}
