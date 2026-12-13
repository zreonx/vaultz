import { PrivateRouteGuard } from "@/components/auth/private-route-guard";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppPageTransition } from "@/components/shared/app-page-transition";
import { AppShellBackdrop } from "@/components/shared/ledger-accent";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { WorkspaceProvider } from "@/context/workspace-context";
import { TutorialProvider } from "@/context/tutorial-context";
import { SpotlightTour } from "@/components/tutorial/spotlight-tour";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrivateRouteGuard>
      <WorkspaceProvider>
        <TutorialProvider>
          <SpotlightTour />
          <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
              <AppShellBackdrop />
              <AppHeader />
              <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 py-4 sm:px-6 sm:py-5">
                <AppPageTransition>{children}</AppPageTransition>
              </main>
            </SidebarInset>
          </SidebarProvider>
        </TutorialProvider>
      </WorkspaceProvider>
    </PrivateRouteGuard>
  );
}
