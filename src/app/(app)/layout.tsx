import { Sidebar } from "@/components/layout/sidebar";
import { MobileHeader } from "@/components/layout/mobile-header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { WorkspaceLoader } from "@/components/layout/workspace-loader";
import { ActiveTimerBanner } from "@/components/time-log/active-timer-banner";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceLoader>
      <div className="min-h-screen bg-background">
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-500/8 via-transparent to-transparent" />
        <Sidebar />
        <div className="lg:pl-64">
          <MobileHeader />
          <ActiveTimerBanner />
          <main className="min-h-screen pb-20 lg:pb-0">{children}</main>
        </div>
        <MobileNav />
      </div>
    </WorkspaceLoader>
  );
}
