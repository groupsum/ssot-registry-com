/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { metadata } from './siteMetadata';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

import { ContactView } from "./components/ContactView";

// Page Imports
import Home from './pages/Home';
import Workflows from './pages/Workflows';
import Packages from './pages/Packages';
import ProofModel from './pages/ProofModel';
import GovernancePacks from './pages/GovernancePacks';
import GovernancePackDetail from './pages/GovernancePackDetail';
import RegistryBrowser from './pages/RegistryBrowser';
import MetadataHub from './pages/MetadataHub';
import Plugins from './pages/Plugins';
import PluginDetail from './pages/PluginDetail';
import ReleaseEvidence from './pages/ReleaseEvidence';
import { releaseEvidence, releaseEvidencePath } from './data/publicReleaseEvidence';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = metadata(pathname.replace(/\/$/, '') || '/');
    if (!page) return;
    document.title = page.title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', page.url);
    for (const [key, value] of Object.entries({
      description: page.description, 'og:title': page.title, 'og:description': page.description,
      'og:url': page.url, 'twitter:title': page.title, 'twitter:description': page.description,
    })) {
      const attr = key.startsWith('og:') ? 'property' : 'name';
      document.querySelector(`meta[${attr}="${key}"]`)?.setAttribute('content', value);
    }
    const graph = document.getElementById('ssot-page-graph');
    if (graph) graph.textContent = JSON.stringify(page.graph);
  }, [pathname]);
  return (
    <>
      <ScrollToTop />
      <div className="flex min-h-screen flex-col bg-white text-zinc-900">
        {/* Navigation Header */}
        <Navbar />

        {/* Primary Page Slots */}
        <main className="flex-grow">
          <Routes>
            <Route path="/contact" element={<ContactView />} />
            <Route path="/" element={<Home />} />
            <Route path="/workflows" element={<Workflows />} />
            <Route path="/packages" element={<Packages />} />
            <Route path="/proof-chain" element={<ProofModel />} />
            <Route path={releaseEvidencePath} element={<ReleaseEvidence />} />
            {releaseEvidence.map(({ path }) => <Route key={path} path={path} element={<ReleaseEvidence />} />)}
            <Route path="/proof-model" element={<Navigate to="/proof-chain" replace />} />
            <Route path="/governance-packs" element={<GovernancePacks />} />
            <Route path="/governance-packs/:slug" element={<GovernancePackDetail />} />
            <Route path="/registry-browser" element={<RegistryBrowser />} />
            <Route path="/corpus-explorer" element={<Navigate to="/registry-browser" replace />} />
            <Route path="/metadata-hub" element={<MetadataHub />} />
            <Route path="/plugins" element={<Plugins />} />
            <Route path="/plugin/:pluginSlug" element={<PluginDetail />} />
            <Route path="/plguin/:pluginSlug" element={<Navigate to="/plugin/:pluginSlug" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Global Footer */}
        <Footer />
      </div>
    </>
  );
}
