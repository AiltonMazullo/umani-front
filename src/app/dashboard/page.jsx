"use client";
import React, { useState } from "react";
import Header from "@/components/features/header";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
  TableOfContents,
  UserPlus,
  Users,
  Clock,
  Activity,
} from "lucide-react";
import StatCard from "@/components/ui/stat-card";
import TableComponent from "@/components/features/table";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useMyProfile } from "@/hooks/useDoctors";
import { usePatientsList } from "@/hooks/usePatients";

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(false);
  const { data: myProfile, loading: loadingProfile } = useMyProfile();
  // Quando não há perfil carregado ainda, não passar filtros (undefined) para manter objeto estável no hook
  const filters = myProfile?.id ? { obstetraPrincipalId: myProfile.id } : undefined;
  const {
    data: patients,
    loading: loadingPatients,
    error: patientsError,
  } = usePatientsList(filters);

  const totalPatients = Array.isArray(patients) ? patients.length : 0;
  const partoFinalizado = Array.isArray(patients)
    ? patients.filter((p) => p?.status === "PARTO_FINALIZADO").length
    : 0;
  const gestantesAtivas = Array.isArray(patients)
    ? patients.filter((p) => p?.status === "ATIVO").length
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6">
            <StatCard
              title="Total de Pacientes"
              value={loadingProfile || loadingPatients ? "--" : totalPatients}
              subtitle={patientsError ? "Erro ao carregar" : ""}
              Icon={Users}
            />
            <StatCard
              title="Partos Finalizados"
              value={loadingProfile || loadingPatients ? "--" : partoFinalizado}
              subtitle={patientsError ? "Erro ao carregar" : ""}
              Icon={Clock}
            />
            <StatCard
              title="Gestantes Ativas"
              value={loadingProfile || loadingPatients ? "--" : gestantesAtivas}
              subtitle={patientsError ? "Erro ao carregar" : ""}
              Icon={Activity}
            />
          </div>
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
            <Button
              onClick={() => router.push("/patients/register")}
              className="cursor-pointer inline-flex items-center gap-2 bg-white text-[#2f4a64] px-4 py-2 border border-[#e5e7eb] shadow-sm hover:border-[#cfd8e3]"
              variant="outline"
            >
              <UserPlus size={18} />
              Nova Paciente
            </Button>
          </div>
          <TableComponent />
        </main>
      </div>
    </ProtectedRoute>
  );
}
