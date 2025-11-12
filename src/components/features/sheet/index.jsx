"use client";
import React, { useState } from "react";
import { Search, Calendar, Users, MapPin, CalendarDays } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";

export default function SheetComponent() {
  const [selected, setSelected] = useState(null);

  return (
    <Sheet>
      <div className="w-full mx-auto rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)] p-4 ">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#2f4a64]/60"
            size={16}
          />
          <Input
            type="search"
            placeholder="Pesquisar por nome..."
            className="w-full pl-9 pr-3 py-2 rounded-full border border-[#e5e7eb] focus-visible:ring-0 focus-visible:outline-none"
          />
        </div>

        <Table className="w-full">
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Idade</TableHead>
              <TableHead>Paridade</TableHead>
              <TableHead>Cidade</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              {
                nome: "Maria Silva",
                idade: 28,
                paridade: "G2P1",
                cidade: "São Paulo",
                status: "Ativa",
                endereco: "Rua das Flores, 123",
                ultimaConsulta: "15/04/2025",
                observacoes: "Gestação sem complicações",
              },
              {
                nome: "Ana Costa",
                idade: 32,
                paridade: "G1P0",
                cidade: "Rio de Janeiro",
                status: "Ativa",
                endereco: "Av. Atlântica, 500",
                ultimaConsulta: "12/03/2025",
                observacoes: "Primeira gestação, sem intercorrências",
              },
              {
                nome: "Júlia Santos",
                idade: 25,
                paridade: "G3P2",
                cidade: "Belo Horizonte",
                status: "Parto realizado",
                endereco: "Rua Diamantina, 45",
                ultimaConsulta: "02/02/2025",
                observacoes: "Parto realizado com sucesso",
              },
              {
                nome: "Beatriz Oliveira",
                idade: 30,
                paridade: "G1P0",
                cidade: "Curitiba",
                status: "Ativa",
                endereco: "Rua XV de Novembro, 210",
                ultimaConsulta: "20/03/2025",
                observacoes: "Sem queixas",
              },
              {
                nome: "Carla Pereira",
                idade: 27,
                paridade: "G2P1",
                cidade: "Porto Alegre",
                status: "Ativa",
                endereco: "Rua da Praia, 80",
                ultimaConsulta: "28/03/2025",
                observacoes: "Acompanhamento regular",
              },
              {
                nome: "Fernanda Lima",
                idade: 29,
                paridade: "G1P0",
                cidade: "Salvador",
                status: "Ativa",
                endereco: "Rua do Carmo, 12",
                ultimaConsulta: "10/04/2025",
                observacoes: "Sem alterações",
              },
              {
                nome: "Patrícia Souza",
                idade: 33,
                paridade: "G4P3",
                cidade: "Fortaleza",
                status: "Ativa",
                endereco: "Av. Beira Mar, 1000",
                ultimaConsulta: "05/04/2025",
                observacoes: "Boa evolução clínica",
              },
            ].map((params, i) => (
              <SheetTrigger asChild key={i}>
                <TableRow
                  onClick={() => setSelected(params)}
                  className="cursor-pointer hover:bg-[#f8fafc]"
                >
                  <TableCell className="text-[#2f4a64]">
                    {params.nome}
                  </TableCell>
                  <TableCell>{params.idade}</TableCell>
                  <TableCell>{params.paridade}</TableCell>
                  <TableCell>{params.cidade}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs border ${
                        params.status === "Ativa"
                          ? "bg-[#cfe1d6] text-[#2f4a64]"
                          : "bg-[#e4d2c7] text-[#2f4a64]"
                      }`}
                    >
                      {params.status}
                    </span>
                  </TableCell>
                </TableRow>
              </SheetTrigger>
            ))}
          </TableBody>
          <TableFooter />
        </Table>
      </div>

      <SheetContent
        side="right"
        className="flex flex-col p-2 sm:max-w-[420px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-right"
      >
        <SheetHeader>
          <SheetTitle>{selected?.nome ?? "Detalhes da paciente"}</SheetTitle>
          <SheetDescription>Detalhes completos da paciente</SheetDescription>
        </SheetHeader>

        {selected ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-full bg-[#eef2f7] flex items-center justify-center">
                <Calendar size={18} className="text-[#2f4a64]" />
              </div>
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">Idade</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.idade} anos
                </div>
              </div>
            </div>

            {/* Paridade */}
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-full bg-[#eef2f7] flex items-center justify-center">
                <Users size={18} className="text-[#2f4a64]" />
              </div>
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">Paridade</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.paridade}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 mt-2 rounded-full bg-[#eef2f7] flex items-center justify-center">
                <MapPin size={18} className="text-[#2f4a64]" />
              </div>
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">Endereço</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.endereco}
                </div>
                <div className="text-xs text-[#64748b]">{selected.cidade}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="h-8 w-8 mb-0.5 rounded-full bg-[#eef2f7] flex items-center justify-center">
                <CalendarDays size={18} className="text-[#2f4a64]" />
              </div>
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">Última Consulta</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.ultimaConsulta}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs border ${
                    selected.status === "Ativa"
                      ? "bg-[#cfe1d6] text-[#2f4a64]"
                      : "bg-[#e4d2c7] text-[#2f4a64]"
                  }`}
                >
                  {selected.status}
                </span>
              </div>
            </div>

            <SheetFooter className="mt-2">
              <SheetClose className="cursor-pointer inline-flex items-center justify-center rounded-md border border-[#e5e7eb] px-4 py-2 text-sm font-medium hover:bg-[#f8fafc]">
                Fechar
              </SheetClose>
            </SheetFooter>
          </div>
        ) : (
          <div className="mt-6 text-sm text-[#64748b]">
            Selecione uma linha da tabela para visualizar os detalhes.
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
