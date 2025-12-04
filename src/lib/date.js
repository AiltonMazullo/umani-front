export const toInputDate = (v) => {
  if (!v) return "";
  const s = String(v);
  if (s.length >= 10) return s.slice(0, 10);
  return s;
};

export const getDateString = (v) => {
  if (!v) return undefined;
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.slice(0, 10);
  return s;
};

export const parseDateString = (value) => {
  if (!value) return null;
  const s = String(value).trim();
  const s10 = s.length >= 10 ? s.slice(0, 10) : s;
  let d = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s10)) {
    d = new Date(`${s10}T00:00:00`);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(s10)) {
    const [dd, mm, yyyy] = s10.split("/");
    d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  } else {
    d = new Date(s10);
  }
  if (isNaN(d.getTime())) return null;
  return d;
};

export const diffInDays = (from, to) => {
  const ms = to.getTime() - from.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
};

