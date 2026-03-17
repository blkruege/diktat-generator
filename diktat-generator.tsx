import { useState } from "react";

const KATEGORIEN = ["Tiere", "Schule", "Zuhause", "Spielen", "Natur", "Essen"];

const CATEGORY_IMAGES = {
  Tiere: "Eine Mama-Katze mit ihrem kleinen Kätzchen auf einer Wiese",
  Schule: "Kinder sitzen fröhlich in einem hellen Klassenzimmer mit Tafel und Büchern",
  Zuhause: "Ein gemütliches Kinderzimmer mit Spielzeug, Bett und Fenster",
  Spielen: "Kinder spielen ausgelassen auf einem bunten Spielplatz",
  Natur: "Eine sonnige Waldlichtung mit Blumen, Schmetterlingen und einem Bach",
  Essen: "Ein gedeckter Tisch mit frischem Obst, Brot und bunten Tellern",
};

function WritingLines({ count = 6 }) {
  return (
    <div className="writing-lines mt-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="writing-line-group" style={{ marginBottom: "18px" }}>
          {/* Hilfslinien-Set: obere Hilfslinie, Mittellinie (gestrichelt), Grundlinie */}
          <div style={{ borderTop: "1px solid #bbb", width: "100%", marginBottom: "10px" }} />
          <div style={{ borderTop: "1px dashed #ddd", width: "100%", marginBottom: "10px" }} />
          <div style={{ borderTop: "1.5px solid #888", width: "100%" }} />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [buchstaben, setBuchstaben] = useState("a, e, i, o, u, m, l, s, r, t, n");
  const [kategorie, setKategorie] = useState("Tiere");
  const [klasse, setKlasse] = useState("1");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const generateDiktat = async () => {
    setLoading(true);
    setError("");
    setResult(null);

    const buchstabenClean = buchstaben
      .split(/[\s,;]+/)
      .map(b => b.trim().toLowerCase())
      .filter(Boolean);

    const prompt = `Du bist ein Experte für Grundschulmaterial (Deutsch, Klasse ${klasse}).

AUFGABE: Erstelle ein kurzes Lese-Diktat für Schreibanfänger.

BEKANNTE BUCHSTABEN DER KINDER (nur diese dürfen in Wörtern vorkommen):
${buchstabenClean.join(", ")}

THEMA/KATEGORIE: ${kategorie}

REGELN (strikt einhalten!):
1. Alle Wörter müssen AUSSCHLIESSLICH aus den bekannten Buchstaben bestehen (Groß- und Kleinschreibung).
2. Erstelle genau 3–4 kurze, einfache, grammatikalisch korrekte Sätze.
3. Sätze sollen motivierend, positiv und kindgerecht sein.
4. Nomen werden groß geschrieben (sofern der Großbuchstabe zu den bekannten Buchstaben passt – verwende sonst nur Wörter, bei denen das möglich ist).
5. Keine schwierigen Lautverbindungen (ch, sch, tz, pf), außer die entsprechenden Buchstabenfolgen sind explizit in der bekannten Buchstabenliste.
6. Bevorzuge kurze Silbenstrukturen (KV-KV-Muster, z.B. "la-la", "ma-ma").
7. Jeder Satz endet mit einem Punkt.

AUSGABE-FORMAT (nur JSON, kein Markdown):
{
  "saetze": ["Satz 1.", "Satz 2.", "Satz 3."],
  "verwendete_woerter": ["wort1", "wort2"],
  "tipp_fuer_lehrkraft": "Kurzer pädagogischer Hinweis zum Diktat (1 Satz)"
}`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await response.json();
      const raw = data.content?.find(b => b.type === "text")?.text || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
    } catch (e) {
      setError("Fehler beim Generieren. Bitte erneut versuchen. (" + e.message + ")");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();

  return (
    <>
      {/* ===== PRINT STYLES ===== */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700&display=swap');

        body { font-family: 'Nunito', Arial, sans-serif; }

        @media print {
          body * { visibility: hidden !important; }
          #arbeitsblatt, #arbeitsblatt * { visibility: visible !important; }
          #arbeitsblatt {
            position: fixed !important;
            top: 0; left: 0;
            width: 210mm;
            min-height: 297mm;
            margin: 0 !important;
            padding: 15mm 18mm !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
          }
          .no-print { display: none !important; }
          .print-title { font-size: 22pt !important; }
          .diktat-text { font-size: 18pt !important; line-height: 2.2 !important; }
        }

        .diktat-text {
          font-family: 'Nunito', Arial, sans-serif;
          font-size: 1.35rem;
          line-height: 2.0;
          letter-spacing: 0.03em;
        }

        .page-bg {
          background: linear-gradient(135deg, #f0f9ff 0%, #fef9ec 100%);
          min-height: 100vh;
          padding: 2rem 1rem;
        }

        .card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.09);
        }

        .btn-primary {
          background: linear-gradient(135deg, #3b82f6, #6366f1);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 0.75rem 2rem;
          font-size: 1.05rem;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.1s, box-shadow 0.1s;
          box-shadow: 0 4px 12px rgba(99,102,241,0.35);
        }
        .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(99,102,241,0.45); }
        .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        .btn-print {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 0.65rem 1.6rem;
          font-size: 0.97rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(16,185,129,0.3);
          transition: transform 0.1s;
        }
        .btn-print:hover { transform: translateY(-1px); }

        .input-field {
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          padding: 0.65rem 1rem;
          font-size: 1rem;
          width: 100%;
          transition: border-color 0.2s;
          font-family: inherit;
        }
        .input-field:focus { outline: none; border-color: #6366f1; }

        .tag {
          display: inline-block;
          background: #ede9fe;
          color: #6d28d9;
          border-radius: 6px;
          padding: 2px 10px;
          font-size: 0.88rem;
          font-weight: 700;
          margin: 2px;
        }

        .ab-header-line {
          border-bottom: 2px solid #6366f1;
          margin-bottom: 0.3rem;
        }

        .bild-placeholder {
          border: 2.5px dashed #a5b4fc;
          border-radius: 12px;
          background: #f5f3ff;
          min-height: 130px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: #7c3aed;
          padding: 1.2rem;
        }

        .satz-block {
          padding: 0.2rem 0;
          border-bottom: 1px dotted #d1d5db;
        }

        .tipp-box {
          background: #fef3c7;
          border-left: 4px solid #f59e0b;
          border-radius: 0 8px 8px 0;
          padding: 0.7rem 1rem;
          font-size: 0.9rem;
          color: #78350f;
          margin-bottom: 1rem;
        }
      `}</style>

      <div className="page-bg">
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>

          {/* ===== HEADER ===== */}
          <div className="text-center mb-8 no-print">
            <div style={{ fontSize: "2.2rem" }}>📝</div>
            <h1 style={{ fontSize: "1.7rem", fontWeight: 800, color: "#3730a3", margin: "0.2rem 0" }}>
              Diktat-Generator – Klasse 1
            </h1>
            <p style={{ color: "#6b7280", fontSize: "0.95rem" }}>
              Passgenaue Diktate auf Basis der gelernten Buchstaben
            </p>
          </div>

          {/* ===== EINGABEMASKE ===== */}
          <div className="card p-6 mb-6 no-print">
            <h2 style={{ fontWeight: 700, fontSize: "1.15rem", color: "#374151", marginBottom: "1.2rem" }}>
              ⚙️ Einstellungen
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2rem" }}>
              {/* Buchstaben */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ display: "block", fontWeight: 700, color: "#374151", marginBottom: "0.4rem", fontSize: "0.95rem" }}>
                  📖 Bekannte Buchstaben <span style={{ color: "#9ca3af", fontWeight: 400 }}>(durch Komma getrennt)</span>
                </label>
                <input
                  className="input-field"
                  value={buchstaben}
                  onChange={e => setBuchstaben(e.target.value)}
                  placeholder="z.B. a, e, i, o, u, m, l, s, r, t"
                />
                <div style={{ marginTop: "0.5rem" }}>
                  {buchstaben.split(/[\s,;]+/).filter(Boolean).map((b, i) => (
                    <span key={i} className="tag">{b.trim()}</span>
                  ))}
                </div>
              </div>

              {/* Kategorie */}
              <div>
                <label style={{ display: "block", fontWeight: 700, color: "#374151", marginBottom: "0.4rem", fontSize: "0.95rem" }}>
                  🎯 Thema
                </label>
                <select
                  className="input-field"
                  value={kategorie}
                  onChange={e => setKategorie(e.target.value)}
                >
                  {KATEGORIEN.map(k => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>

              {/* Klasse */}
              <div>
                <label style={{ display: "block", fontWeight: 700, color: "#374151", marginBottom: "0.4rem", fontSize: "0.95rem" }}>
                  🏫 Halbjahr
                </label>
                <select className="input-field" value={klasse} onChange={e => setKlasse(e.target.value)}>
                  <option value="1">1. Halbjahr (Anfänger)</option>
                  <option value="2">2. Halbjahr (Fortgeschritten)</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
              <button className="btn-primary" onClick={generateDiktat} disabled={loading}>
                {loading ? "⏳ Wird generiert..." : "✨ Diktat generieren"}
              </button>
            </div>

            {error && (
              <div style={{ marginTop: "1rem", color: "#dc2626", background: "#fef2f2", borderRadius: "8px", padding: "0.75rem 1rem", fontSize: "0.9rem" }}>
                ⚠️ {error}
              </div>
            )}
          </div>

          {/* ===== ARBEITSBLATT ===== */}
          {result && (
            <>
              {/* Lehrkraft-Tipp (kein Druck) */}
              <div className="tipp-box no-print">
                💡 <strong>Hinweis für die Lehrkraft:</strong> {result.tipp_fuer_lehrkraft}
              </div>

              {/* Print-Button */}
              <div className="no-print" style={{ textAlign: "right", marginBottom: "0.8rem" }}>
                <button className="btn-print" onClick={handlePrint}>
                  🖨️ Als PDF drucken
                </button>
              </div>

              {/* ===== DAS EIGENTLICHE ARBEITSBLATT ===== */}
              <div id="arbeitsblatt" className="card"
                style={{ padding: "2rem 2.5rem", background: "white" }}>

                {/* AB-Header */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#9ca3af", marginBottom: "2px" }}>Name</div>
                    <div className="ab-header-line" style={{ height: "28px" }} />
                  </div>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#9ca3af", marginBottom: "2px" }}>Datum</div>
                    <div className="ab-header-line" style={{ height: "28px" }} />
                  </div>
                </div>

                {/* Titel */}
                <h1 className="print-title" style={{
                  textAlign: "center",
                  fontWeight: 800,
                  fontSize: "1.6rem",
                  color: "#3730a3",
                  marginBottom: "1.5rem",
                  letterSpacing: "0.05em"
                }}>
                  📝 Mein Lese-Diktat – {kategorie}
                </h1>

                {/* Bild-Platzhalter */}
                <div className="bild-placeholder" style={{ marginBottom: "1.8rem" }}>
                  <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🖼️</div>
                  <div style={{ fontWeight: 700, fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.3rem" }}>
                    Bild einfügen
                  </div>
                  <div style={{ fontSize: "0.92rem", color: "#5b21b6" }}>
                    {CATEGORY_IMAGES[kategorie]}
                  </div>
                </div>

                {/* Diktat-Text */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <div style={{ fontWeight: 700, fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#6b7280", marginBottom: "0.6rem" }}>
                    Lese den Text:
                  </div>
                  {result.saetze.map((satz, i) => (
                    <div key={i} className="diktat-text satz-block">
                      {satz}
                    </div>
                  ))}
                </div>

                {/* Trennlinie */}
                <hr style={{ border: "none", borderTop: "2.5px solid #e0e7ff", margin: "1.5rem 0" }} />

                {/* Schreibbereich */}
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.82rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#6b7280", marginBottom: "0.6rem" }}>
                    Schreibe das Diktat hier:
                  </div>
                  <WritingLines count={result.saetze.length * 2 + 2} />
                </div>

                {/* Footer */}
                <div style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.75rem", color: "#d1d5db" }}>
                  Diktat-Generator · Klasse 1 · Thema: {kategorie}
                </div>
              </div>
            </>
          )}

          {/* ===== PLACEHOLDER wenn noch kein Diktat ===== */}
          {!result && !loading && (
            <div className="card no-print" style={{ padding: "3rem", textAlign: "center", color: "#9ca3af" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✏️</div>
              <div style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "0.5rem" }}>
                Noch kein Diktat generiert
              </div>
              <div style={{ fontSize: "0.92rem" }}>
                Trage die bekannten Buchstaben ein, wähle ein Thema<br />und klicke auf „Diktat generieren".
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
