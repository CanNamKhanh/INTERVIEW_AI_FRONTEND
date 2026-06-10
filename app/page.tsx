import { Index } from "@/routes";
import { AppProvider } from "./_components/app-context";
import { AuthProvider } from "@/contexts/auth.context";
import { Toaster } from "@/components/ui/sonner";

function HomePage() {
  return (
    <>
      <AuthProvider>
        <AppProvider>
          <Index />
        </AppProvider>
      </AuthProvider>
      <Toaster />
    </>
  );
}

export default HomePage;
