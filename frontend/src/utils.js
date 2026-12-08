import { useEffect, useRef, useState } from "react";

// "2026-12-07 18:55:10" -> Date (heure locale)
export function parseDate(value) {
  if (!value) return null;
  const d = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatTime(d) {
  return d ? d.toLocaleTimeString("fr-FR") : "";
}

export function formatDay(d) {
  return d
    ? d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
    : "";
}

export function relative(d, now) {
  if (!d) return "";
  const s = Math.max(0, Math.round((now - d.getTime()) / 1000));
  if (s < 5) return "à l'instant";
  if (s < 60) return `il y a ${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} h`;
  return `il y a ${Math.floor(h / 24)} j`;
}

// Regroupe ["20","5","20"] -> [{value:20,count:2},{value:5,count:1}] (valeurs décroissantes)
export function groupBills(billets = []) {
  const counts = {};
  billets.forEach((b) => {
    const v = Number(b);
    if (!Number.isNaN(v)) counts[v] = (counts[v] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([value, count]) => ({ value: Number(value), count }))
    .sort((a, b) => b.value - a.value);
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Fait « rouler » un nombre vers sa nouvelle valeur.
export function useCountUp(target, duration = 650) {
  const [value, setValue] = useState(target);
  const shown = useRef(target);

  useEffect(() => {
    if (reduceMotion()) {
      shown.current = target;
      setValue(target);
      return undefined;
    }
    const from = shown.current;
    if (from === target) return undefined;
    const start = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = Math.round(from + (target - from) * eased);
      shown.current = v;
      setValue(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}
