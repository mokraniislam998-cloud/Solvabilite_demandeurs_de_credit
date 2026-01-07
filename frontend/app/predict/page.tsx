"use client";

import React, { useMemo, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type PredictDecision = "PEUT_REMBOURSER" | "RISQUE";
type RiskLevel = "FAIBLE" | "MOYEN" | "ELEVEE";

type PredictResponse = {
  decision: PredictDecision;
  probability: number; // 0..1 (idéalement)
  risk_level: RiskLevel;
};

type FormState = {
  Reason: string;
  Marital_status: string;
  Title: string;
  Spouse_title: string; // "" => null envoyé à l'API
  Guarantee: string;
  Insurance: string;
  Housing: string;
  Housing_type: string;
  Job: string;

  Children: number | string;
  Bank_seniority: number | string;
  Wages: number | string;
  Spouse_Wages: number | string;
  Family_count: number | string;
  Income_per_head: number | string;
  Rent: number | string;
  Age: number | string;
  Current_loans: number | string;
  Loan_Length: number | string;
};

type Options = {
  Reason: string[];
  Marital_status: string[];
  Title: string[];
  Spouse_title: string[];
  Guarantee: string[];
  Insurance: string[];
  Housing: string[];
  Housing_type: string[];
  Job: string[];
};

type BadgeProps = { ok: boolean; children: React.ReactNode };
const Badge: React.FC<BadgeProps> = ({ ok, children }) => (
  <span
    style={{
      display: "inline-block",
      padding: "6px 10px",
      borderRadius: 999,
      fontWeight: 800,
      background: ok ? "#e8fff1" : "#ffecec",
      border: ok ? "1px solid #30a46c" : "1px solid #e5484d",
      color: ok ? "#18794e" : "#b42318",
      fontSize: 12,
      letterSpacing: 0.2,
    }}
  >
    {children}
  </span>
);

type FieldProps = { label: string; children: React.ReactNode };
const Field: React.FC<FieldProps> = ({ label, children }) => (
  <label style={{ display: "block", marginBottom: 12 }}>
    <div style={{ fontSize: 13, marginBottom: 6, color: "#333", fontWeight: 700 }}>{label}</div>
    {children}
  </label>
);

/** ---------- Graphiques (SVG) ---------- **/

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const formatPct = (p: number) => `${Math.round(clamp01(p) * 100)}%`;

const riskMeta = (risk: RiskLevel) => {
  switch (risk) {
    case "FAIBLE":
      return { label: "Risque faible", bg: "#e8fff1", bd: "#30a46c", fg: "#18794e" };
    case "MOYEN":
      return { label: "Risque moyen", bg: "#fff7e6", bd: "#f5a524", fg: "#8a4b00" };
    case "ELEVEE":
    default:
      return { label: "Risque élevé", bg: "#ffecec", bd: "#e5484d", fg: "#b42318" };
  }
};

type DonutProps = {
  value: number; // 0..1
  label: string;
  subLabel?: string;
};

const Donut: React.FC<DonutProps> = ({ value, label, subLabel }) => {
  const v = clamp01(value);
  const size = 120;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * v;

  return (
    <div style={{ display: "grid", placeItems: "center", width: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
        {/* Track */}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eee" strokeWidth={stroke} />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#111"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>

      <div style={{ marginTop: -92, textAlign: "center" }}>
        <div style={{ fontSize: 22, fontWeight: 900 }}>{formatPct(v)}</div>
        <div style={{ fontSize: 12, color: "#555", fontWeight: 700 }}>{label}</div>
        {subLabel ? <div style={{ fontSize: 11, color: "#777" }}>{subLabel}</div> : null}
      </div>
    </div>
  );
};

type ProbBarProps = { value: number };
const ProbBar: React.FC<ProbBarProps> = ({ value }) => {
  const v = clamp01(value);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#555" }}>
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>

      <div
        style={{
          position: "relative",
          height: 12,
          borderRadius: 999,
          background: "#eee",
          overflow: "hidden",
          marginTop: 6,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${v * 100}%`,
            background: "#111",
            borderRadius: 999,
            transition: "width 300ms ease",
          }}
        />
        {/* repère 50% */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            bottom: 0,
            width: 1,
            background: "#bbb",
          }}
        />
      </div>

      <div style={{ marginTop: 8, fontSize: 13 }}>
        Probabilité de rembourser : <b>{formatPct(v)}</b>
      </div>
    </div>
  );
};

/** ---------- Page ---------- **/

export default function PredictPage() {
  const options = useMemo<Options>(
    () => ({
      Reason: ["Other", "TV", "Mail"],
      Marital_status: ["Partner", "Married", "Single", "Divorced", "Separated", "Widowed"],
      Title: ["Mr", "Mrs", "Miss"],
      Spouse_title: ["", "Mr", "Mrs", "Miss"],
      Guarantee: ["Yes", "No"],
      Insurance: ["Yes", "No"],
      Housing: ["Rent", "Owner", "Family"],
      Housing_type: ["Flat", "House"],
      Job: ["Worker", "Skilled Worker", "Office employee", "Teacher", "Retired", "Other"],
    }),
    []
  );

  const [form, setForm] = useState<FormState>({
    Reason: "Other",
    Marital_status: "Married",
    Title: "Mr",
    Spouse_title: "",
    Guarantee: "Yes",
    Insurance: "No",
    Housing: "Rent",
    Housing_type: "Flat",
    Job: "Worker",

    Children: 0,
    Bank_seniority: 1,
    Wages: 1800,
    Spouse_Wages: 0,
    Family_count: 1,
    Income_per_head: 1800,
    Rent: 400,
    Age: 30,
    Current_loans: 0,
    Loan_Length: 12,
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [error, setError] = useState<string>("");

  const setField = <K extends keyof FormState>(name: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toNumber = (v: number | string) => {
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const payload = {
        ...form,
        Children: toNumber(form.Children),
        Bank_seniority: toNumber(form.Bank_seniority),
        Wages: toNumber(form.Wages),
        Spouse_Wages: toNumber(form.Spouse_Wages),
        Family_count: toNumber(form.Family_count),
        Income_per_head: toNumber(form.Income_per_head),
        Rent: toNumber(form.Rent),
        Age: toNumber(form.Age),
        Current_loans: toNumber(form.Current_loans),
        Loan_Length: toNumber(form.Loan_Length),
        Spouse_title: form.Spouse_title === "" ? null : form.Spouse_title,
      };

      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API error ${res.status}: ${text}`);
      }

      const data: PredictResponse = await res.json();

      // sécurité: si l'API renvoie un % (0..100), on le ramène sur 0..1
      const prob =
        data.probability > 1 ? clamp01(data.probability / 100) : clamp01(data.probability);

      setResult({ ...data, probability: prob });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur inconnue";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ padding: 24, fontFamily: "system-ui", maxWidth: 900 }}>
      <h1 style={{ marginBottom: 8 }}>Prédiction de remboursement</h1>
      <p style={{ marginTop: 0, color: "#444" }}>
        Remplis le formulaire, puis clique sur <b>Prédire</b>.
      </p>

      <form onSubmit={onSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ gridColumn: "1 / -1", padding: 16, border: "1px solid #ddd", borderRadius: 12 }}>
          <h3 style={{ marginTop: 0 }}>Informations générales</h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Field label="Reason">
              <select
                value={form.Reason}
                onChange={(e) => setField("Reason", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Reason.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Marital_status">
              <select
                value={form.Marital_status}
                onChange={(e) => setField("Marital_status", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Marital_status.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Title">
              <select
                value={form.Title}
                onChange={(e) => setField("Title", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Title.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Spouse_title (optionnel)">
              <select
                value={form.Spouse_title}
                onChange={(e) => setField("Spouse_title", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Spouse_title.map((v) => (
                  <option key={v || "empty"} value={v}>
                    {v === "" ? "—" : v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Guarantee">
              <select
                value={form.Guarantee}
                onChange={(e) => setField("Guarantee", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Guarantee.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Insurance">
              <select
                value={form.Insurance}
                onChange={(e) => setField("Insurance", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Insurance.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Housing">
              <select
                value={form.Housing}
                onChange={(e) => setField("Housing", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Housing.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Housing_type">
              <select
                value={form.Housing_type}
                onChange={(e) => setField("Housing_type", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              >
                {options.Housing_type.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Job">
              <input
                value={form.Job}
                onChange={(e) => setField("Job", e.target.value)}
                placeholder="ex: Worker"
                style={{ width: "100%", padding: 10 }}
              />
              <div style={{ marginTop: 6, fontSize: 12, color: "#666" }}>
                Exemples: {options.Job.join(", ")}
              </div>
            </Field>
          </div>
        </div>

        <div style={{ gridColumn: "1 / -1", padding: 16, border: "1px solid #ddd", borderRadius: 12 }}>
          <h3 style={{ marginTop: 0 }}>Données financières & famille</h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Field label="Age">
              <input
                type="number"
                value={form.Age}
                onChange={(e) => setField("Age", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Children">
              <input
                type="number"
                value={form.Children}
                onChange={(e) => setField("Children", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Family_count">
              <input
                type="number"
                value={form.Family_count}
                onChange={(e) => setField("Family_count", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Bank_seniority">
              <input
                type="number"
                value={form.Bank_seniority}
                onChange={(e) => setField("Bank_seniority", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Wages">
              <input
                type="number"
                value={form.Wages}
                onChange={(e) => setField("Wages", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Spouse_Wages">
              <input
                type="number"
                value={form.Spouse_Wages}
                onChange={(e) => setField("Spouse_Wages", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Income_per_head">
              <input
                type="number"
                value={form.Income_per_head}
                onChange={(e) => setField("Income_per_head", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Rent">
              <input
                type="number"
                value={form.Rent}
                onChange={(e) => setField("Rent", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Current_loans">
              <input
                type="number"
                value={form.Current_loans}
                onChange={(e) => setField("Current_loans", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>

            <Field label="Loan_Length (mois)">
              <input
                type="number"
                value={form.Loan_Length}
                onChange={(e) => setField("Loan_Length", e.target.value)}
                style={{ width: "100%", padding: 10 }}
              />
            </Field>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 12,
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #333",
              background: "#111",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            {loading ? "Prédiction..." : "Prédire"}
          </button>

          {error && <div style={{ marginTop: 12, color: "#b42318", whiteSpace: "pre-wrap" }}>{error}</div>}

          {result && (
            <div
              style={{
                marginTop: 16,
                padding: 16,
                border: "1px solid #ddd",
                borderRadius: 14,
                background: "#fff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <h3 style={{ margin: 0 }}>Résultat</h3>

                {(() => {
                  const meta = riskMeta(result.risk_level);
                  return (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 10px",
                        borderRadius: 999,
                        fontWeight: 900,
                        background: meta.bg,
                        border: `1px solid ${meta.bd}`,
                        color: meta.fg,
                        fontSize: 12,
                        letterSpacing: 0.3,
                      }}
                    >
                      {meta.label.toUpperCase()}
                    </span>
                  );
                })()}
              </div>

              <div
                style={{
                  marginTop: 14,
                  display: "grid",
                  gridTemplateColumns: "140px 1fr",
                  gap: 16,
                  alignItems: "center",
                }}
              >
                <Donut
                  value={result.probability}
                  label="Rembourser"
                  subLabel={result.decision === "PEUT_REMBOURSER" ? "Décision OK" : "Décision RISQUE"}
                />

                <div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <Badge ok={result.decision === "PEUT_REMBOURSER"}>{result.decision}</Badge>
                    <div style={{ fontSize: 13, color: "#444" }}>
                      Score modèle : <b>{result.probability}</b>
                    </div>
                  </div>

                  <div style={{ marginTop: 12 }}>
                    <ProbBar value={result.probability} />
                  </div>

                  <div style={{ marginTop: 10, fontSize: 12, color: "#666" }}>
                    Interprétation rapide :{" "}
                    <b>
                      {result.probability >= 0.7
                        ? "profil plutôt solide"
                        : result.probability >= 0.45
                        ? "profil à surveiller"
                        : "profil risqué"}
                    </b>
                    .
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>

      <div style={{ marginTop: 18, fontSize: 12, color: "#666" }}>
        API utilisée: <code>{API_URL}</code>
      </div>
    </main>
  );
}
