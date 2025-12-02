"use client";
import { Button } from "@/components/ui/button";
import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import SheetComponent from "@/components/features/sheet";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function PatientList() {
  const router = useRouter();

  return (
    <ProtectedRoute>
      <div className="w-full h-screen overflow-hidden bg-[--background] p-16">
        <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-4 w-full rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] bg-white/90 backdrop-blur">
          <div className="flex flex-row items-center gap-2">
            <Button
              variant="ghost"
              className="p-2 cursor-pointer"
              onClick={() => router.push("/dashboard")}
              aria-label="Voltar"
            >
              <ArrowLeft size={18} />
            </Button>
            <h1 className="font-bold">Lista de Pacientes</h1>
          </div>
          <div className="flex flex-row items-center">
            <Button
              variant="ghost"
              className=" cursor-pointer"
              onClick={() => router.push("/patients/register")}
            >
              <LogOutIcon />
              Inserir Paciente +
            </Button>
          </div>
        </header>
        <main className="w-full h-auto flex items-center justify-center p-6">
          <SheetComponent />
        </main>
      </div>
    </ProtectedRoute>
  );
}
