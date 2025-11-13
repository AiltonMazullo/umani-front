"use client";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import Option from "@/components/features/option";
import { usePatient } from "@/hooks/usePatients";

export default function EditPatientPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const { data: patient, loading, error } = usePatient(id);

  return (
    <ProtectedRoute>
      <div className="w-full min-h-screen bg-[--background] p-20 pt-24 pb-10 flex items-center">
        <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-4 w-full rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] bg-white/90 backdrop-blur">
          <div className="flex flex-row items-center gap-2">
            <Button
              variant="ghost"
              className="p-2 cursor-pointer"
              onClick={() => router.back()}
              aria-label="Voltar"
            >
              <ArrowLeft size={18} />
            </Button>
            <h1 className="font-bold">Editar Paciente</h1>
          </div>
        </header>
        <main className="w-full">
          {loading && <div className="p-4">Carregando dados...</div>}
          {error && !loading && (
            <div className="p-4 text-red-600">Erro ao carregar paciente</div>
          )}
          {!loading && !error && patient && (
            <Option initialData={patient} mode="edit" />
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}