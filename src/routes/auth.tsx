import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { signIn, signUp, getSession } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in · Cube Auth" },
      { name: "description", content: "A wild 3D login experience." },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
});

const signupSchema = schema
  .extend({ confirm: z.string() })
  .refine((d) => d.password === d.confirm, {
    message: "Passwords don't match",
    path: ["confirm"],
  });

function FloatingCubes() {
  const cubes = [
    { top: "8%",  left: "6%",  delay: "0s",   accent: false },
    { top: "70%", left: "10%", delay: "-3s",  accent: true  },
    { top: "20%", left: "85%", delay: "-6s",  accent: true  },
    { top: "75%", left: "82%", delay: "-9s",  accent: false },
    { top: "45%", left: "50%", delay: "-2s",  accent: false },
  ];
  return (
    <div className="cube-wrap" aria-hidden="true">
      {cubes.map((c, i) => (
        <div
          key={i}
          className={`cube ${c.accent ? "accent" : ""}`}
          style={{ top: c.top, left: c.left, animationDelay: c.delay }}
        >
          <div className="face f1" /><div className="face f2" /><div className="face f3" />
          <div className="face f4" /><div className="face f5" /><div className="face f6" />
        </div>
      ))}
    </div>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirm?: string }>({});

  useEffect(() => {
    getSession().then((session) => {
      if (session) navigate({ to: "/dashboard" });
    });
  }, [navigate]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 600);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const parsed =
      mode === "signup"
        ? signupSchema.safeParse({ email, password, confirm })
        : schema.safeParse({ email, password });

    if (!parsed.success) {
      const fieldErrors: { email?: string; password?: string; confirm?: string } = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as "email" | "password" | "confirm";
        fieldErrors[k] = issue.message;
      }
      setErrors(fieldErrors);
      triggerShake();
      toast.error("Fix the highlighted fields");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        await signUp({ data: { email: parsed.data.email, password: parsed.data.password } });
        toast.success("Account created! Welcome aboard.");
      } else {
        await signIn({ data: { email: parsed.data.email, password: parsed.data.password } });
        toast.success("Login successful. Hold on tight.");
      }
      setSuccess(true);
      setTimeout(() => navigate({ to: "/dashboard" }), 1100);
    } catch (err: any) {
      triggerShake();
      toast.error(err?.message ?? "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setEmail("");
    setPassword("");
    setConfirm("");
    setErrors({});
    triggerShake();
  };

  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-12">
      <FloatingCubes />

      <div className="scene-3d relative z-10 w-full max-w-md">
        <h1 className="title-3d text-5xl md:text-6xl font-black text-center text-primary mb-3">
          CUBE&nbsp;AUTH
        </h1>
        <p className="text-center text-sm uppercase tracking-[0.3em] text-muted-foreground mb-6">
          {mode === "login" ? "// Welcome back" : "// Create your account"}
        </p>

        <form
          onSubmit={handleSubmit}
          className={`card-3d relative rounded-3xl p-8 ${shake ? "shake" : ""} ${success ? "success" : ""}`}
        >
          <div className="scan-line" />

          <div className="flex gap-2 mb-6" style={{ transform: "translateZ(30px)" }}>
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 py-2 rounded-xl font-bold tracking-wide transition-all ${
                mode === "login"
                  ? "bg-primary text-primary-foreground"
                  : "bg-transparent text-muted-foreground border-2 border-border"
              }`}
            >
              LOGIN
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`flex-1 py-2 rounded-xl font-bold tracking-wide transition-all ${
                mode === "signup"
                  ? "bg-accent text-accent-foreground"
                  : "bg-transparent text-muted-foreground border-2 border-border"
              }`}
            >
              SIGN UP
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-widest text-primary mb-2">
                Username / Email
              </label>
              <div className="field-3d rounded-xl px-4 py-3">
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@cube.dev"
                  className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                />
              </div>
              {errors.email && <p className="text-destructive text-xs mt-2 font-semibold">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold uppercase tracking-widest text-primary mb-2">
                Password
              </label>
              <div className="field-3d rounded-xl px-4 py-3">
                <input
                  id="password"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                />
              </div>
              {errors.password && <p className="text-destructive text-xs mt-2 font-semibold">{errors.password}</p>}
            </div>

            {mode === "signup" && (
              <div>
                <label htmlFor="confirm" className="block text-xs font-bold uppercase tracking-widest text-accent mb-2">
                  Confirm Password
                </label>
                <div className="field-3d rounded-xl px-4 py-3">
                  <input
                    id="confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                {errors.confirm && <p className="text-destructive text-xs mt-2 font-semibold">{errors.confirm}</p>}
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-8">
            <button
              type="submit"
              disabled={loading}
              className="btn-3d flex-1 rounded-xl py-3 font-black tracking-widest uppercase text-sm disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "..." : mode === "login" ? "Login" : "Create"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="btn-3d-secondary flex-1 rounded-xl py-3 font-black tracking-widest uppercase text-sm"
            >
              Reset
            </button>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6" style={{ transform: "translateZ(20px)" }}>
            Powered by JSON Auth · No Supabase required
          </p>
        </form>
      </div>

      <Toaster theme="dark" position="top-center" richColors />
    </main>
  );
}
