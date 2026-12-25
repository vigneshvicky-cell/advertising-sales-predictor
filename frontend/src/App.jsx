import { useState, useRef, useEffect, useMemo } from "react";
import "./App.css";

const API_URL = "https://advertising-sales-predictor-1.onrender.com/";

function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let start = null;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min((t - start) / 1400, 1);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [value]);
  return <>{n.toFixed(2)}</>;
}

const FIELDS = [
  { key: "TV", label: "TV Ad Spend", icon: "📺" },
  { key: "Radio", label: "Radio Ad Spend", icon: "📻" },
  { key: "Newspaper", label: "Newspaper Ad Spend", icon: "📰" },
];

export default function App() {
  const [form, setForm] = useState({ TV: "", Radio: "", Newspaper: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const cardRef = useRef(null);

  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, () => ({
        left: Math.random() * 100,
        size: 2 + Math.random() * 5,
        delay: Math.random() * 10,
        duration: 8 + Math.random() * 10,
      })),
    []
  );

  const onMove = (e) => {
    const c = cardRef.current;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    c.style.transform = `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  };
  const onLeave = () => {
    cardRef.current.style.transform =
      "perspective(1000px) rotateX(0deg) rotateY(0deg)";
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          TV: Number(form.TV),
          Radio: Number(form.Radio),
          Newspaper: Number(form.Newspaper),
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setResult(data.predicted_sales);
    } catch {
      setError("Server கிடைக்கல. Backend ஓடுதான்னு பாரு.");
    }
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="orb orb3" />
      {particles.map((p, i) => (
        <span
          key={i}
          className="particle"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      <h1 className="title">Sales Predictor</h1>
      <p className="subtitle">AI powered advertising sales prediction</p>

      <form
        className="card"
        ref={cardRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        onSubmit={submit}
      >
        {FIELDS.map((f, i) => (
          <div className="field" key={f.key} style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
            <label>
              <span className="icon">{f.icon}</span> {f.label}
            </label>
            <input
              type="number"
              step="any"
              required
              placeholder="0.0"
              value={form[f.key]}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
            />
          </div>
        ))}

        <button type="submit" disabled={loading}>
          {loading ? <span className="spinner" /> : "Predict Sales 🚀"}
        </button>

        {error && <p className="error">{error}</p>}

        {result !== null && (
          <div className="result">
            <p>Predicted Sales</p>
            <h2>
              <CountUp value={result} />
            </h2>
          </div>
        )}
      </form>
    </div>
  );
}