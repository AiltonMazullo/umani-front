import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const medicaId = localStorage.getItem("medicaId");
  const role = localStorage.getItem("role");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Inclui identificador da médica quando disponível
  // Respeita headers explícitos da chamada (não sobrescreve)
  const shouldIncludeMedica = Boolean(medicaId);
  const hasExplicitMedicaHeader = Boolean(
    config.headers["medicaId"] || config.headers["X-Medica-Id"]
  );
  if (shouldIncludeMedica && !hasExplicitMedicaHeader) {
    config.headers["medicaId"] = medicaId;
    config.headers["X-Medica-Id"] = medicaId;
  }
  if (process.env.NODE_ENV !== "production") {
    try {
      console.debug("[API]", config.method?.toUpperCase(), config.url, {
        baseURL: config.baseURL,
        hasAuth: Boolean(token),
        medicaId,
        role,
        includeMedicaHeader: shouldIncludeMedica,
        contentType: config.headers["Content-Type"],
        // Headers finais enviados (após qualquer override pontual)
        finalMedicaId: config.headers["medicaId"],
        finalXMedicaId: config.headers["X-Medica-Id"],
        hasFinalMedicaHeader: Boolean(
          config.headers["medicaId"] || config.headers["X-Medica-Id"]
        ),
        respectedExplicitHeader: hasExplicitMedicaHeader,
      });
    } catch {}
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export default api;
