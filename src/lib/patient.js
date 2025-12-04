import { parseDateString, diffInDays } from "./date";

export const normalizeStatus = (s) => {
  if (!s) return "";
  const v = String(s).trim().toUpperCase();
  if (v === "ATIVO" || v === "ATIVA") return "ATIVO";
  if (v === "PARTO_FINALIZADO" || v === "PARTO FINALIZADO")
    return "PARTO_FINALIZADO";
  return v;
};

export const formatDoctorLabel = (doc) => {
  if (!doc) return "";
  const nome = doc?.nome ? String(doc.nome).trim() : "";
  const username = doc?.username ? String(doc.username).trim() : "";
  if (nome) return nome;
  if (username) return username;
  return String(doc?.id || "");
};

export const toCsvArray = (v) => {
  if (!v) return [];
  return String(v)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
};

export const formatIG = (daysTotal) => {
  if (typeof daysTotal !== "number" || !isFinite(daysTotal) || daysTotal < 0)
    return null;
  const weeks = Math.floor(daysTotal / 7);
  const days = daysTotal % 7;
  if (days === 0) return `${weeks} semanas`;
  return `${weeks}+${days} semanas`;
};

export const computeIGPreview = (dumDate, usDate, igUsInput) => {
  const today = new Date();
  const dum = parseDateString(dumDate);
  if (dum) {
    const days = diffInDays(dum, today);
    return formatIG(days);
  }
  const us = parseDateString(usDate);
  const igUs = igUsInput ? Number(igUsInput) : NaN;
  if (us && !Number.isNaN(igUs)) {
    const baseDays = Math.round(igUs * 7);
    const daysSince = diffInDays(us, today);
    return formatIG(baseDays + daysSince);
  }
  return null;
};

