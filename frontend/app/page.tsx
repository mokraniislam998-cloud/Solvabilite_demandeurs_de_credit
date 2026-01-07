import Link from "next/link";

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui",
        background: "linear-gradient(135deg, #0f172a, #1e293b)",
        color: "#fff",
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 700,
          width: "100%",
          background: "#ffffff",
          color: "#0f172a",
          borderRadius: 16,
          padding: "32px 36px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
        }}
      >
        <h1 style={{ marginTop: 0, fontSize: 28 }}>
          Plateforme de simulation de crédit
        </h1>

        <p style={{ fontSize: 16, lineHeight: 1.6, marginBottom: 20 }}>
          Bienvenue sur notre plateforme d’aide à la décision bancaire.  
          Cet outil vous permet de <b>simuler la capacité de remboursement</b> d’un
          demandeur de crédit à partir de ses informations personnelles et financières.
        </p>

        <div
          style={{
            background: "#f1f5f9",
            borderRadius: 12,
            padding: 16,
            marginBottom: 24,
          }}
        >
          <h3 style={{ marginTop: 0 }}>🎯 Objectif</h3>
          <ul style={{ paddingLeft: 18, margin: 0, lineHeight: 1.6 }}>
            <li>Évaluer le risque de non-remboursement</li>
            <li>Aider les conseillers bancaires à la décision</li>
            <li>Fournir un score simple et compréhensible</li>
          </ul>
        </div>

        <div style={{ textAlign: "center" }}>
          <Link
            href="/predict"
            style={{
              display: "inline-block",
              padding: "12px 20px",
              borderRadius: 10,
              background: "#0f172a",
              color: "#fff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: 16,
            }}
          >
            ▶ Lancer une simulation de crédit
          </Link>
        </div>

        <p
          style={{
            marginTop: 24,
            fontSize: 12,
            color: "#475569",
            textAlign: "center",
          }}
        >
          Outil pédagogique – les résultats sont indicatifs et ne remplacent pas
          une analyse financière complète.
        </p>
      </div>
    </main>
  );
}
