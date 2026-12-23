import { usePlatformMetrics } from "@/hooks/usePlatformMetrics";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  TrendingUp,
  ShieldCheck,
  Trash2,
  Building2,
  CheckCircle,
  Sparkles,
  CircleAlert,
} from "lucide-react";

export function InvestorMetricsModal() {
  const { data: metrics, error, isLoading } = usePlatformMetrics();

  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant="secondary" size="sm" className="gap-1.5 font-medium" />}
      >
        <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        <span>Live Telemetry</span>
      </DialogTrigger>

      <DialogContent className="telemetry-dialog">
        <DialogHeader className="telemetry-header">
          <Badge variant="outline" className="telemetry-badge">
            <Sparkles size={13} aria-hidden="true" />
            Live Postgres Telemetry
          </Badge>
          <DialogTitle className="telemetry-title">
            Platform Integrity & Traction
          </DialogTitle>
          <DialogDescription className="telemetry-description">
            Real-time proof of how direct ATS syncing eliminates ghost jobs and
            restores candidate trust.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <div className="telemetry-error" role="alert">
            <CircleAlert size={19} aria-hidden="true" />
            <p>Unable to load platform metrics: {error.message}</p>
          </div>
        ) : (
        <div className="telemetry-grid">
          {/* KPI 1: Active Verified Roles */}
          <div className="telemetry-metric">
            <div className="telemetry-metric-heading">
              <span>VERIFIED ACTIVE ROLES</span>
              <ShieldCheck size={18} aria-hidden="true" />
            </div>
            <div className="telemetry-metric-value">
              {isLoading ? "..." : (metrics?.active_jobs ?? "—")}
            </div>
            <p>
              100% synced directly from employer ATS endpoints
            </p>
          </div>

          {/* KPI 2: Ghost Jobs Purged */}
          <div className="telemetry-metric">
            <div className="telemetry-metric-heading">
              <span>GHOST JOBS PURGED</span>
              <Trash2 size={18} aria-hidden="true" />
            </div>
            <div className="telemetry-metric-value">
              {isLoading ? "..." : (metrics?.purged_jobs ?? "—")}
            </div>
            <p>
              Auto-removed immediately upon ATS closure
            </p>
          </div>

          {/* KPI 3: Employer Response Rate */}
          <div className="telemetry-metric">
            <div className="telemetry-metric-heading">
              <span>EMPLOYER RESPONSE RATE</span>
              <CheckCircle size={18} aria-hidden="true" />
            </div>
            <div className="telemetry-metric-value">
              {isLoading ? "..." : metrics?.response_rate != null ? `${metrics.response_rate}%` : "—"}
            </div>
            <p>
              {metrics?.total_tracked
                ? `Verified across ${metrics.total_tracked} tracked submissions`
                : "Crowd-sourced applicant outcome verification"}
            </p>
          </div>

          {/* KPI 4: Direct ATS Employers */}
          <div className="telemetry-metric">
            <div className="telemetry-metric-heading">
              <span>DIRECT ATS EMPLOYERS</span>
              <Building2 size={18} aria-hidden="true" />
            </div>
            <div className="telemetry-metric-value">
              {isLoading ? "..." : (metrics?.verified_companies ?? "—")}
            </div>
            <p>
              Zero staffing agencies or third-party recruiters
            </p>
          </div>
        </div>
        )}

        {/* Investor Thesis Callout */}
        <div className="telemetry-callout">
          <p>
            Why We Win Against LinkedIn:
          </p>
          <ul>
            <li>
              Zero manual job expiration lag — closed reqs vanish automatically.
            </li>
            <li>
              Upfront salary & tech-stack parsing built specifically for IT
              talent.
            </li>
            <li>
              Crowd-sourced "ghosting" accountability scores per employer.
            </li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
