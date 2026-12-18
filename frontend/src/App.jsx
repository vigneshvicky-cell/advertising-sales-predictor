import { useState } from "react";

const css = `
  body {
    margin: 0;
    display: block;
    min-height: 100vh;
    background: linear-gradient(135deg, #1e1b4b, #4338ca 55%, #0ea5e9);
    font-family: "Segoe UI", Arial, sans-serif;
  }
  .page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    box-sizing: border-box;
  }
  .card {
    width: 100%;
    max-width: 420px;
    background: #ffffff;
    color: #1f2937;
    border-radius: 20px;
    padding: 32px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
  }
  .card h1 { margin: 0; font-size: 26px; color: #312e81; }
  .card .sub { margin: 6px 0 24px; color: #6b7280; font-size: 14px; }
  .field { margin-bottom: 16px; }
  .field label {
    display: block;
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 600;
    color: #374151;
  }
  .field input {
    width: 100%;
    box-sizing: border-box;
    padding: 12px 14px;
    font-size: 16px;
    color: #111827;
    background: #f9fafb;
    border: 2px solid #e5e7eb;
    border-radius: 10px;
    outline: none;
    transition: border-color 0.2s;
  }
  .field input:focus { border-color: #4f46e5; background: #fff; }
  .btn {
    width: 100%;
    margin-top: 8px;
    padding: 14px;
    font-size: 16px;
    font-weight: 700;
    color: #fff;
    background: linear-gradient(135deg, #4f46e5, #0ea5e9);
    border: none;
    border-radius: 10px;
    cursor: pointer;
    transition: transform 0.15s, opacity 0.2s;
  }
  .btn:hover { transform: translateY(-2px); }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
  .result {
    margin-top: 22px;
    padding: 18px;
    text-align: center;
    background: #eef2ff;
    border-radius: 12px;
  }
  .result .label { font-size: 13px; color: #6b7280; }
  .result .value { font-size: 38px; font-weight: 800; color: #4338ca; }
  .error {
    margin-top: 18px;
    padding: 12px;
    text-align: center;
    color: #b91c1c;
    background: #fee2e2;
    border-radius: 10px;
    font-size: 14px;
  }
`;

function App() {
  const [form, setForm] = useState({ TV: "", Radio: "", Newspaper: "" });
  const [sales, setSales] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSales(null);
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          TV: Number(form.TV),
          Radio: Number(form.Radio),
          Newspaper: Number(form.Newspaper),
        }),
      });
      if (!res.ok) throw new Error("bad response");
      const data = await res.json();
      setSales(data.sales);
    } catch {
      setError("Server கிடைக்கல. FastAPI ஓடுதான்னு பாருங்க.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "TV", label: "TV Advertising Spend" },
    { name: "Radio", label: "Radio Advertising Spend" },
    { name: "Newspaper", label: "Newspaper Advertising Spend" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="page">
        <div className="card">
          <h1>Sales Predictor</h1>
          <p className="sub">Enter your ad budget and see the expected sales.</p>

          <form onSubmit={handleSubmit}>
            {fields.map((f) => (
              <div className="field" key={f.name}>
                <label>{f.label}</label>
                <input
                  type="number"
                  step="any"
                  name={f.name}
                  placeholder="0.0"
                  value={form[f.name]}
                  onChange={handleChange}
                  required
                />
              </div>
            ))}
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Predicting..." : "Predict Sales"}
            </button>
          </form>

          {sales !== null && (
            <div className="result">
              <div className="label">Predicted Sales</div>
              <div className="value">{sales}</div>
            </div>
          )}
          {error && <div className="error">{error}</div>}
        </div>
      </div>
    </>
  );
}

export default App;