import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { getSession, signOut } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · Cube Auth" },
      { name: "description", content: "You're inside the cube." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    getSession().then((session) => {
      if (!session) {
        navigate({ to: "/auth" });
      } else {
        setEmail(session.email);
      }
    });
  }, [navigate]);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate({ to: "/auth" });
  };

  return (
    <main className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      <div className="cube-wrap" aria-hidden="true">
        <div className="cube" style={{ top: "15%", left: "12%", animationDelay: "-1s" }}>
          <div className="face f1" /><div className="face f2" /><div className="face f3" />
          <div className="face f4" /><div className="face f5" /><div className="face f6" />
        </div>
        <div className="cube accent" style={{ top: "65%", left: "78%", animationDelay: "-5s" }}>
          <div className="face f1" /><div className="face f2" /><div className="face f3" />
          <div className="face f4" /><div className="face f5" /><div className="face f6" />
        </div>
      </div>

      <div className="scene-3d relative z-10 w-full max-w-lg text-center">
        <h1 className="title-3d text-5xl md:text-6xl font-black text-primary mb-6">YOU'RE&nbsp;IN</h1>
        <div className="card-3d rounded-3xl p-8">
          <p className="text-muted-foreground text-sm uppercase tracking-widest mb-2">Signed in as</p>
          <p className="text-2xl font-bold text-foreground break-all mb-8">{email ?? "…"}</p>
          <button onClick={handleSignOut} className="btn-3d rounded-xl px-8 py-3 font-black tracking-widest uppercase text-sm">
            Sign out
          </button>
        </div>
      </div>

      <Toaster theme="dark" position="top-center" richColors />
    </main>
  );
}
