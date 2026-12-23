import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { useCallback, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { JobBoard } from "./components/jobs/JobBoard";
import { JobDetailSheet } from "./components/jobs/JobDetailSheet";
import { Navbar } from "./components/Navbar";
import { TrackedJobs } from "./components/jobs/TrackedJobs";
import { InvestorMetricsModal } from "./components/pitch/InvestorMetricsModal";
import type { Job } from "./types";
import { isPreview } from "./lib/supabase";
import bridgeItLogo from "../images/bridgeitlogo-light.png";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export function App() {
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const closeDetails = useCallback(() => setSelectedJob(null), []);
  const { pathname } = useLocation();

  const toggleSave = (jobId: string) => {
    setSavedIds((previous) => {
      const next = new Set(previous);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      return next;
    });
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="app-shell">
        <Navbar isPreview={isPreview} />
        <div className="app-main">
          <header className="topbar">
            <div className="topbar-inner">
              <div className="page-context">
                <span className="page-eyebrow">YOUR WORKSPACE</span>
                <span className="page-title">
                  {pathname === "/tracker" ? "Tracked jobs" : "Find jobs"}
                </span>
              </div>
              <div className="nav-actions">
                <InvestorMetricsModal />
                {isPreview && <span className="preview-pill">Preview</span>}
              </div>
            </div>
          </header>
          <Routes>
            <Route
              path="/"
              element={
                <JobBoard
                  savedIds={savedIds}
                  onSave={toggleSave}
                  onOpen={setSelectedJob}
                  isPreview={isPreview}
                />
              }
            />
            <Route
              path="/tracker"
              element={
                <TrackedJobs
                  savedIds={savedIds}
                  onSave={toggleSave}
                  onOpen={setSelectedJob}
                  isPreview={isPreview}
                />
              }
            />
          </Routes>
          <JobDetailSheet isPreview={isPreview} job={selectedJob} onClose={closeDetails} />
          <footer className="site-footer" id="setup">
            <div className="site-footer-inner">
              <div className="site-footer-brand">
                <img
                  alt="bridgeIT"
                  className="footer-brand-image"
                  src={bridgeItLogo}
                />
                <span>Less noise. Better work.</span>
              </div>
              <a
                href="https://supabase.com/docs"
                rel="noreferrer"
                target="_blank"
              >
                {isPreview ? "Connect your job data" : "About Supabase"} <ArrowRight size={15} />
              </a>
            </div>
          </footer>
        </div>
      </div>
    </QueryClientProvider>
  );
}

export default App;
