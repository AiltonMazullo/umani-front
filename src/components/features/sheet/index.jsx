"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Search, Calendar, Users, CalendarDays } from "lucide-react";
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
import { usePatientsList } from "@/hooks/usePatients";
import { useMyProfile } from "@/hooks/useDoctors";

export default function SheetComponent({
  filters: externalFilters = undefined,
}) {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const {
    data: patients,
    loading,
    error,
    refetch,
  } = usePatientsList(externalFilters);
  const { data: myProfile } = useMyProfile();
  const router = useRouter();
  
  // Verifica se o usuário é ADMIN
  const isAdmin = myProfile?.role === "ADMIN";

  // Aplica filtro de mês e ano no lado do cliente se presente em externalFilters
  const displayPatients = Array.isArray(patients)
    ? patients.filter((p) => {
        // filtro por nome já é feito via refetch, mas mantemos a verificação local por segurança
        const matchesSearch = search
          ? (p?.nome || "").toLowerCase().includes(search.toLowerCase())
          : true;
        // filtro de mês e ano baseado em ultimaConsulta (ISO ou string com data)
        const monthFilter = externalFilters?.month;
        const yearFilter = externalFilters?.year;
        const dateStr = p?.ultimaConsulta || p?.dataParto || p?.dpp || "";
        if (!dateStr && (monthFilter !== "all" || yearFilter !== "all")) return false;
        if (monthFilter === "all" && yearFilter === "all") return matchesSearch;
        const s = String(dateStr);
        const iso = s.length >= 10 ? s.slice(0, 10) : s;
        const d = new Date(iso);
        if (isNaN(d.getTime())) return false;
        const m = d.getMonth() + 1; // 1..12
        const y = d.getFullYear();
        const matchesMonth = !monthFilter || monthFilter === "all" || m === Number(monthFilter);
        const matchesYear = !yearFilter || yearFilter === "all" || y === Number(yearFilter);
        return matchesSearch && matchesMonth && matchesYear;
      })
    : [];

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
            value={search}
            onChange={(e) => {
              const v = e.target.value;
              setSearch(v);
              // refetch com filtro de nome para sincronizar com a tabela
              refetch?.({ nome: v });
            }}
          />
        </div>

        <Table className="w-full">
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Idade</TableHead>
              <TableHead>Paridade</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Data Provável do Parto </TableHead>
              {isAdmin && <TableHead>Obstetra Principal</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={isAdmin ? 6 : 5}>Carregando...</TableCell>
              </TableRow>
            )}
            {error && !loading && (
              <TableRow>
                <TableCell colSpan={isAdmin ? 6 : 5} className="text-red-600">
                  Erro ao carregar pacientes
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              !error &&
              Array.isArray(displayPatients) &&
              displayPatients.length === 0 && (
                <TableRow>
                  <TableCell colSpan={isAdmin ? 6 : 5}>Nenhum paciente encontrado</TableCell>
                </TableRow>
              )}
            {!loading &&
              !error &&
              Array.isArray(displayPatients) &&
              displayPatients.map((p, i) => (
                <SheetTrigger asChild key={p?.id ?? `row-${i}`}>
                  <TableRow
                    key={p?.id ? `${p.id}-${i}` : `row-${i}`}
                    onClick={() => setSelected(p)}
                    className="cursor-pointer hover:bg-[#f8fafc] transition-all duration-200 animate-in fade-in-0 slide-in-from-bottom-1"
                  >
                    <TableCell className="text-[#2f4a64]">
                      {p?.nome ?? "-"}
                    </TableCell>
                    <TableCell key={`${p?.id ?? i}-idade`}>
                      {p?.idade ?? "-"}
                    </TableCell>
                    <TableCell>{p?.paridade ?? "-"}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs border ${
                          p?.status === "ATIVO"
                            ? "bg-[#cfe1d6] text-[#2f4a64]"
                            : "bg-[#e4d2c7] text-[#2f4a64]"
                        }`}
                      >
                        {p?.status ?? "-"}
                      </span>
                    </TableCell>
                    <TableCell>{p?.dpp ?? "-"}</TableCell>
                    {isAdmin && (
                      <TableCell className="text-[#2f4a64]">
                        {p?.obstetraPrincipal?.username ?? p?.obstetraPrincipalNome ?? "-"}
                      </TableCell>
                    )}
                  </TableRow>
                </SheetTrigger>
              ))}
          </TableBody>
          <TableFooter />
        </Table>
      </div>

      <SheetContent
        side="right"
        className="flex flex-col p-2 sm:max-w-[420px] h-full overflow-y-auto data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-right"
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
            {/* DPP */}
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 mb-0.5 rounded-full bg-[#eef2f7] flex items-center justify-center">
                <CalendarDays size={18} className="text-[#2f4a64]" />
              </div>
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">DPP</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.dpp ?? "-"}
                </div>
              </div>
            </div>
            {/* Última consulta */}
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 mb-0.5 rounded-full bg-[#eef2f7] flex items-center justify-center">
                <CalendarDays size={18} className="text-[#2f4a64]" />
              </div>
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">Última Consulta</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.ultimaConsulta ?? "-"}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-1 text-xs border ${
                    selected.status === "ATIVO"
                      ? "bg-[#cfe1d6] text-[#2f4a64]"
                      : "bg-[#e4d2c7] text-[#2f4a64]"
                  }`}
                >
                  {selected.status}
                </span>
              </div>
            </div>

            {/* Campos adicionais cadastrados */}
            <div className="grid grid-cols-1 gap-3 mt-2">
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">Paridade</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.paridade ?? "-"}
                </div>
              </div>
              <div className="flex-1 border-b pb-3">
                <div className="text-xs text-[#64748b]">Comorbidades</div>
                <div className="text-sm font-medium text-[#2f4a64]">
                  {selected.comorbidades ?? "-"}
                </div>
              </div>
              {/* Campos específicos de PARTO_FINALIZADO */}
              {selected.status === "PARTO_FINALIZADO" && (
                <>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">IG</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.ig ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Via de Parto</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.viaParto ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Data do Parto</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.parto ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Hospital</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.hospital ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">
                      Causa da Cesariana
                    </div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.cesarianaCausa ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Obstetras</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {Array.isArray(selected.principalId) &&
                      selected.obstetrasIds.length > 0
                        ? selected.obstetrasIds.join(", ")
                        : "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Anestesista</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.anestesista ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Analgesia</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.analgesia ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Pediatra</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.pediatra ?? "-"}
                    </div>
                  </div>
                  <div className="flex-1 border-b pb-3">
                    <div className="text-xs text-[#64748b]">Doula</div>
                    <div className="text-sm font-medium text-[#2f4a64]">
                      {selected.doula ?? "-"}
                    </div>
                  </div>
                </>
              )}
              {/* Flags de contrato */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748b]">
                  Contrato Entregue:
                </span>
                <span className="text-sm font-medium text-[#2f4a64]">
                  {selected.contratoEntregue ? "Sim" : "Não"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748b]">
                  Contrato Assinado:
                </span>
                <span className="text-sm font-medium text-[#2f4a64]">
                  {selected.contratoAssinado ? "Sim" : "Não"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#64748b]">APA Realizada:</span>
                <span className="text-sm font-medium text-[#2f4a64]">
                  {selected.apaRealizada ? "Sim" : "Não"}
                </span>
              </div>
            </div>

            <SheetFooter className="mt-2">
              <SheetClose className="cursor-pointer inline-flex items-center justify-center rounded-md border border-[#e5e7eb] px-4 py-2 text-sm font-medium hover:bg-[#f8fafc]">
                Fechar
              </SheetClose>
              <Button
                variant="ghost"
                className="cursor-pointer inline-flex items-center justify-center rounded-md border border-[#e5e7eb] px-4 py-2 text-sm font-medium hover:bg-[#f8fafc]"
                onClick={() =>
                  selected?.id && router.push(`/patients/${selected.id}`)
                }
              >
                Editar
              </Button>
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
