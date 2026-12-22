import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import FloatingChat from "./FloatingChat";
import { AnalyticsListener } from "./AnalyticsListener";

/** The woven edge of the cloth: an invariant strip down the left of every page. */
const Selvedge = () => (
  <div
    aria-hidden
    className="fixed inset-y-0 left-0 z-[60] flex w-[var(--selvedge)] items-end justify-center border-r-2 border-gold bg-primary pb-6"
  >
    <span className="whitespace-nowrap text-[0.6875rem] font-bold uppercase tracking-[0.22em] text-primary-foreground [writing-mode:vertical-rl] rotate-180 md:text-xs">
      AspireGate · Honest guidance · Design 93093
    </span>
  </div>
);

const Layout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col pl-[var(--selvedge)]">
      <AnalyticsListener />
      <Selvedge />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingChat />
    </div>
  );
};

export default Layout;
