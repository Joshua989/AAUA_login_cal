import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calculator — Tactile" },
      { name: "description", content: "A beautifully crafted 3D calculator in black and white." },
    ],
  }),
  component: Index,
});

type Op = "+" | "-" | "*" | "/" | "\\" | "^" | "%" | null;

function compute(a: number, b: number, op: Op): number {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
    case "\\": return a === 0 ? NaN : b / a; // reverse divide
    case "^": return Math.pow(a, b);
    case "%": return a % b;
    default: return b;
  }
}

const format = (n: number): string => {
  if (!isFinite(n)) return "Error";
  const s = Number(n.toPrecision(12)).toString();
  return s.length > 14 ? n.toExponential(6) : s;
};

function Index() {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<Op>(null);
  const [fresh, setFresh] = useState(true);

  const inputDigit = (d: string) => {
    if (display === "Error") return reset();
    if (fresh) { setDisplay(d === "." ? "0." : d); setFresh(false); return; }
    if (d === "." && display.includes(".")) return;
    if (display.length >= 14) return;
    setDisplay(display === "0" && d !== "." ? d : display + d);
  };

  const reset = () => { setDisplay("0"); setAcc(null); setOp(null); setFresh(true); };

  const setOperator = (next: Op) => {
    if (display === "Error") return;
    const cur = parseFloat(display);
    if (acc !== null && op && !fresh) {
      const r = compute(acc, cur, op);
      setDisplay(format(r));
      setAcc(r);
    } else {
      setAcc(cur);
    }
    setOp(next);
    setFresh(true);
  };

  const equals = () => {
    if (acc === null || op === null) return;
    const r = compute(acc, parseFloat(display), op);
    setDisplay(format(r));
    setAcc(null); setOp(null); setFresh(true);
  };

  const negate = () => setDisplay(d => d.startsWith("-") ? d.slice(1) : d === "0" ? d : "-" + d);

  const keys: { label: string; onClick: () => void; variant: "num" | "op" | "fn" | "eq"; wide?: boolean }[] = [
    { label: "C", onClick: reset, variant: "fn" },
    { label: "±", onClick: negate, variant: "fn" },
    { label: "%", onClick: () => setOperator("%"), variant: "op" },
    { label: "÷", onClick: () => setOperator("/"), variant: "op" },

    { label: "7", onClick: () => inputDigit("7"), variant: "num" },
    { label: "8", onClick: () => inputDigit("8"), variant: "num" },
    { label: "9", onClick: () => inputDigit("9"), variant: "num" },
    { label: "×", onClick: () => setOperator("*"), variant: "op" },

    { label: "4", onClick: () => inputDigit("4"), variant: "num" },
    { label: "5", onClick: () => inputDigit("5"), variant: "num" },
    { label: "6", onClick: () => inputDigit("6"), variant: "num" },
    { label: "−", onClick: () => setOperator("-"), variant: "op" },

    { label: "1", onClick: () => inputDigit("1"), variant: "num" },
    { label: "2", onClick: () => inputDigit("2"), variant: "num" },
    { label: "3", onClick: () => inputDigit("3"), variant: "num" },
    { label: "+", onClick: () => setOperator("+"), variant: "op" },

    { label: "\\", onClick: () => setOperator("\\"), variant: "fn" },
    { label: "0", onClick: () => inputDigit("0"), variant: "num" },
    { label: ".", onClick: () => inputDigit("."), variant: "num" },
    { label: "^", onClick: () => setOperator("^"), variant: "op" },

    { label: "=", onClick: equals, variant: "eq", wide: true },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6 calc-stage">
      <div className="w-full max-w-sm">
        <h1 className="sr-only">Calculator</h1>

        <div className="calc-body">
          <div className="calc-screen">
            <div className="calc-screen-meta">
              {op && acc !== null ? `${format(acc)} ${({"*":"×","/":"÷","-":"−","+":"+","^":"^","%":"%","\\":"\\"} as Record<string,string>)[op]}` : "\u00A0"}
            </div>
            <div className="calc-screen-value" aria-live="polite">{display}</div>
          </div>

          <div className="calc-grid">
            {keys.map((k, i) => (
              <button
                key={i}
                onClick={k.onClick}
                className={`calc-key calc-key--${k.variant} ${k.wide ? "calc-key--wide" : ""}`}
                aria-label={k.label}
              >
                <span>{k.label}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="calc-caption">Tactile · Monochrome</p>
      </div>
    </div>
  );
}
