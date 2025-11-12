"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-4 w-full rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] bg-white/90 backdrop-blur">
      <h5 className="text-3xl font-bold text-(--secundary) text-center ml-6">
        Umani+
      </h5>
      <div className="flex flex-row items-center gap-6 text-">
        <p className="text-(--secundary)">
          Bem-vindo, <span className="font-bold">Ailton</span>
        </p>
        <Button
          variant="ghost"
          className="bg-none cursor-pointer"
          onClick={() => router.push("/")}
        >
          <LogOutIcon />
          Sair
        </Button>
      </div>
    </header>
  );
}
