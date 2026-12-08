import { useCallback, useEffect, useRef, useState } from "react";
import { getCommandes, getDetections, getLast, getStats, sendCommande } from "./api.js";
import { ACTIONS, POLL_MS, REQUIRE_BILL } from "./config.js";
import { groupBills, useNow } from "./utils.js";
import Header from "./components/Header.jsx";
import Ticket from "./components/Ticket.jsx";
import PaymentPanel from "./components/PaymentPanel.jsx";
import StatsPanel from "./components/StatsPanel.jsx";
import HistoryPanel from "./components/HistoryPanel.jsx";
import JournalPanel from "./components/JournalPanel.jsx";

export default function App() {
  const now = useNow(1000);
  const [online, setOnline] = useState(true);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [last, setLast] = useState(null);
  const [hasData, setHasData] = useState(false);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [commandes, setCommandes] = useState(null); // null : route /api/commandes absente
  const [localLog, setLocalLog] = useState([]);
  const [busy, setBusy] = useState("");
  const [feedback, setFeedback] = useState(null);
  const loading = useRef(false);

  const refresh = useCallback(async () => {
    if (loading.current) return;
    loading.current = true;
    const [l, h, s, c] = await Promise.allSettled([
      getLast(),
      getDetections(10),
      getStats(),
      getCommandes(8),
    ]);
    const ok = [l, h, s].some((r) => r.status === "fulfilled");
    setOnline(ok);
    if (ok) setUpdatedAt(new Date());
    if (l.status === "fulfilled") {
      setLast(l.value);
      setHasData(l.value !== null);
    }
    if (h.status === "fulfilled") setHistory(h.value);
    if (s.status === "fulfilled") setStats(s.value);
    setCommandes(c.status === "fulfilled" ? c.value : null);
    loading.current = false;
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  // Le message de confirmation disparaît tout seul.
  useEffect(() => {
    if (!feedback) return undefined;
    const id = setTimeout(() => setFeedback(null), 6000);
    return () => clearTimeout(id);
  }, [feedback]);

  async function onAction(action) {
    setBusy(action);
    setFeedback(null);
    try {
      await sendCommande(action);
      setFeedback({ type: "ok", text: `${ACTIONS[action]} : commande envoyée.` });
      setLocalLog((log) =>
        [{ id: `local-${Date.now()}`, action, date: new Date().toISOString() }, ...log].slice(0, 8)
      );
      refresh();
    } catch (e) {
      setFeedback({
        type: "error",
        text: "La commande n'a pas été envoyée. Vérifiez que le serveur est lancé.",
      });
    } finally {
      setBusy("");
    }
  }

  const bills = last && last.detecte ? groupBills(last.billets) : [];
  const total = bills.reduce((sum, b) => sum + b.value * b.count, 0);
  const hasBill = bills.length > 0;
  const canAct = online && (!REQUIRE_BILL || hasBill);
  const lastReal = history.find((h) => h.detecte) || (last && last.detecte ? last : null);

  return (
    <div className="app">
      <Header online={online} updatedAt={updatedAt} />

      {!online && (
        <div className="banner" role="alert">
          <strong>Le serveur ne répond pas.</strong> Vérifiez que <code>node server.js</code> est
          lancé dans le dossier backend. La page se reconnecte toute seule.
        </div>
      )}

      <main className="main">
        <Ticket
          bills={bills}
          total={total}
          lastReal={lastReal}
          online={online}
          hasData={hasData}
          now={now}
        />
        <div className="side">
          <PaymentPanel
            total={total}
            hasBill={hasBill}
            canAct={canAct}
            busy={busy}
            feedback={feedback}
            onAction={onAction}
          />
          <StatsPanel stats={stats} />
        </div>
      </main>

      <div className="lower">
        <HistoryPanel history={history} now={now} />
        <JournalPanel items={commandes ?? localLog} now={now} />
      </div>
    </div>
  );
}
