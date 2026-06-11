import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cube Auth — 3D Login" },
      { name: "description", content: "A wild 3D login experience with crazy animations, powered by Lovable Cloud." },
      { property: "og:title", content: "Cube Auth — 3D Login" },
      { property: "og:description", content: "A wild 3D login experience with crazy animations." },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ to: "/auth", replace: true });
  }, [navigate]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <p className="text-muted-foreground">Loading the cube…</p>
    </div>
  );
}
