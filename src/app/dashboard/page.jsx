"use client";
import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Header from "@/components/features/header";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
  TableOfContents,
  UserPlus,
  Users,
  Clock,
  Activity,
  CalendarDays,
  Calendar,
} from "lucide-react";
import StatCard from "@/components/ui/stat-card";
import SheetComponent from "@/components/features/sheet";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useMyProfile } from "@/hooks/useDoctors";
import { usePatientsList } from "@/hooks/usePatients";

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("all"); // "all" ou 1..12
  const [selectedYear, setSelectedYear] = useState("all"); // "all" ou ano específico
  const [showMonthMenu, setShowMonthMenu] = useState(false);
  const [showYearMenu, setShowYearMenu] = useState(false);
  const { data: myProfile, loading: loadingProfile } = useMyProfile();
  // Quando não há perfil carregado ainda, não passar filtros (undefined) para manter objeto estável no hook
  const filters = myProfile?.id
    ? { obstetraPrincipalId: myProfile.id }
    : undefined;
  const {
    data: patients,
    loading: loadingPatients,
    error: patientsError,
  } = usePatientsList(filters);

  const getPatientDate = (p) => {
    const date = p?.ultimaConsulta || p?.dataParto || p?.dpp || null;

    if (!date) return null;

    const iso = String(date).slice(0, 10);
    const parsed = new Date(iso);

    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const filteredPatients = useMemo(() => {
    if (!Array.isArray(patients)) return [];

    const noMonthFilter = selectedMonth === "all";
    const noYearFilter = selectedYear === "all";

    if (noMonthFilter && noYearFilter) return patients;

    return patients.filter((p) => {
      const date = getPatientDate(p);
      if (!date) return false;

      const m = date.getMonth() + 1;
      const y = date.getFullYear();

      const matchesMonth = noMonthFilter || m === Number(selectedMonth);
      const matchesYear = noYearFilter || y === Number(selectedYear);

      return matchesMonth && matchesYear;
    });
  }, [patients, selectedMonth, selectedYear]);

  const totalPatients = Array.isArray(filteredPatients)
    ? filteredPatients.length
    : 0;
  const partoFinalizado = Array.isArray(filteredPatients)
    ? filteredPatients.filter((p) => p?.status === "PARTO_FINALIZADO").length
    : 0;
  const gestantesAtivas = Array.isArray(filteredPatients)
    ? filteredPatients.filter((p) => p?.status === "ATIVO").length
    : 0;

  const handleViewPatients = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push("/patients");
    }, 1000);
  };

  const router = useRouter();

  return (
    <ProtectedRoute>
      <div className="w-full h-screen overflow-hidden pt-20">
        <Header />
        <main className="w-full h-screen ">
          <AnimatePresence mode="wait">
            <motion.div
              key={`stats-${selectedMonth}-${selectedYear}`}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <StatCard
                title="Total de Pacientes"
                value={loadingProfile || loadingPatients ? "--" : totalPatients}
                subtitle={patientsError ? "Erro ao carregar" : ""}
                Icon={Users}
              />
              <StatCard
                title="Partos Finalizados"
                value={
                  loadingProfile || loadingPatients ? "--" : partoFinalizado
                }
                subtitle={patientsError ? "Erro ao carregar" : ""}
                Icon={Clock}
              />
              <StatCard
                title="Gestantes Ativas"
                value={
                  loadingProfile || loadingPatients ? "--" : gestantesAtivas
                }
                subtitle={patientsError ? "Erro ao carregar" : ""}
                Icon={Activity}
              />
            </motion.div>
          </AnimatePresence>
          <div className="flex items-center gap-3 p-6">
            <Button
              onClick={handleViewPatients}
              className="cursor-pointer inline-flex items-center gap-2"
            >
              <TableOfContents size={18} />
              Ver Todas Pacientes
              {isLoading ? (
                <div className="flex justify-center items-center">
                  <div
                    className="h-5 w-5 animate-spin rounded-full border-4 border-solid"
                    style={{
                      borderColor: "var(#FFF)",
                      borderTopColor: "transparent",
                    }}
                    aria-label="Carregando"
                    role="status"
                  />
                </div>
              ) : null}
            </Button>
            {/* Filtro de mês como botão com dropdown */}
            <div className="relative">
              <Button
                onClick={() => setShowMonthMenu((v) => !v)}
                className="cursor-pointer inline-flex items-center gap-2 bg-white text-[#2f4a64] px-4 py-2 border border-[#e5e7eb] shadow-sm hover:border-[#cfd8e3]"
                variant="outline"
              >
                <CalendarDays size={18} />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`label-${selectedMonth}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    {selectedMonth === "all"
                      ? "Todos os meses"
                      : `Mês: ${new Date(
                          2020,
                          Number(selectedMonth) - 1,
                          1
                        ).toLocaleString("pt-BR", { month: "long" })}`}
                  </motion.span>
                </AnimatePresence>
              </Button>
              <AnimatePresence>
                {showMonthMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -4 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute z-50 mt-2 bg-white border border-[#e5e7eb] rounded-md shadow-lg p-2 min-w-[200px] max-h-64 overflow-auto"
                  >
                    {[
                      { value: "all", label: "Todos os meses" },
                      { value: "1", label: "Janeiro" },
                      { value: "2", label: "Fevereiro" },
                      { value: "3", label: "Março" },
                      { value: "4", label: "Abril" },
                      { value: "5", label: "Maio" },
                      { value: "6", label: "Junho" },
                      { value: "7", label: "Julho" },
                      { value: "8", label: "Agosto" },
                      { value: "9", label: "Setembro" },
                      { value: "10", label: "Outubro" },
                      { value: "11", label: "Novembro" },
                      { value: "12", label: "Dezembro" },
                    ].map((m, idx) => (
                      <motion.button
                        key={m.value}
                        className="block w-full text-left px-3 py-1.5 rounded hover:bg-[#f8fafc] text-[#2f4a64]"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{
                          duration: 0.12,
                          ease: "easeOut",
                          delay: 0.01 * idx,
                        }}
                        onClick={() => {
                          setSelectedMonth(m.value);
                          setShowMonthMenu(false);
                        }}
                      >
                        {m.label}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {/* Filtro de ano como botão com dropdown */}
            <div className="relative">
              <Button
                onClick={() => setShowYearMenu((v) => !v)}
                className="cursor-pointer inline-flex items-center gap-2 bg-white text-[#2f4a64] px-4 py-2 border border-[#e5e7eb] shadow-sm hover:border-[#cfd8e3]"
                variant="outline"
              >
                <Calendar size={18} />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`label-${selectedYear}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    {selectedYear === "all"
                      ? "Todos os anos"
                      : `Ano: ${selectedYear}`}
                  </motion.span>
                </AnimatePresence>
              </Button>
              <AnimatePresence>
                {showYearMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -4 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute z-50 mt-2 bg-white border border-[#e5e7eb] rounded-md shadow-lg p-2 min-w-[200px] max-h-64 overflow-auto"
                  >
                    {[
                      { value: "all", label: "Todos os anos" },
                      { value: 2030, label: "2030" },
                      { value: 2029, label: "2029" },
                      { value: 2028, label: "2028" },
                      { value: 2027, label: "2027" },
                      { value: 2026, label: "2026" },
                      { value: "2025", label: "2025" },
                    ].map((y, idx) => (
                      <motion.button
                        key={y.value}
                        className="block w-full text-left px-3 py-1.5 rounded hover:bg-[#f8fafc] text-[#2f4a64]"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{
                          duration: 0.12,
                          ease: "easeOut",
                          delay: 0.01 * idx,
                        }}
                        onClick={() => {
                          setSelectedYear(y.value);
                          setShowYearMenu(false);
                        }}
                      >
                        {y.label}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Button
              onClick={() => router.push("/patients/register")}
              className="cursor-pointer inline-flex items-center gap-2 bg-white text-[#2f4a64] px-4 py-2 border border-[#e5e7eb] shadow-sm hover:border-[#cfd8e3]"
              variant="outline"
            >
              <UserPlus size={18} />
              Nova Paciente
            </Button>
          </div>
          <SheetComponent
            filters={
              myProfile?.id
                ? {
                    obstetraPrincipalId: myProfile.id,
                    month: selectedMonth,
                    year: selectedYear,
                  }
                : { month: selectedMonth, year: selectedYear }
            }
          />
        </main>
      </div>
    </ProtectedRoute>
  );
}
