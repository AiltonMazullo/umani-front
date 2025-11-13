"use client";
import { useState } from "react";
import ProtectedRoute from "@/components/protectedRoute";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Option from "@/components/features/option";

export default function RegisterPatient() {
  const router = useRouter();
  const [status, setStatus] = useState("");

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
            <h1 className="font-bold">Lista de Pacientes</h1>
          </div>
        </header>
        <Option />
      </div>
    </ProtectedRoute>
  );
}
