"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
  Search,
  Calendar,
  Users,
  CalendarDays,
  ContactRound,
} from "lucide-react";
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
import { usePatientsList, usePatientActions } from "@/hooks/usePatients";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useMyProfile, useDoctorsList } from "@/hooks/useDoctors";
import { ConfirmModal } from "@/components/ui/confirm-modal";

export default function SheetComponent({
  filters: externalFilters = undefined,
}) {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const {
    data: patients,
    loading,
    error,
    refetch,
  } = usePatientsList(externalFilters);
  const { data: myProfile } = useMyProfile();
  const { data: doctors } = useDoctorsList();
  const { remove, loading: deleting } = usePatientActions();
  const doctorById = React.useMemo(() => {
    const map = new Map();
    if (Array.isArray(doctors)) {
      for (const d of doctors) {
        if (d?.id) map.set(d.id, d);
      }
    }
    return map;
  }, [doctors]);

  const formatDoctorLabel = (doc) => {
    if (!doc) return "";
    const parts = [];
    if (doc?.nome) parts.push(String(doc.nome));
    if (doc?.username) parts.push(String(doc.username));
    const joined = parts.join(", ");
    return joined || String(doc?.id || "");
  };

  // Obtém rótulo da equipe (obstetra 2/3) por índice, com vários fallbacks
  const getTeamLabelByIndex = (params, index) => {
    if (!params) return "-";
    const teamIds = Array.isArray(params?.obstetrasIds)
      ? params.obstetrasIds
      : [];
    const id = teamIds[index];
    if (id) {
      const doc = doctorById.get(id);
      const label = formatDoctorLabel(doc) || String(id);
      if (label) return label;
    }
    const teamObjs = Array.isArray(params?.obstetras) ? params.obstetras : [];
    const obj = teamObjs[index];
    if (obj) {
      const label = formatDoctorLabel(obj);
      if (label) return label;
    }
    return "-";
  };

  const getObstetra2Label = (params) => getTeamLabelByIndex(params, 0);
  const getObstetra3Label = (params) => getTeamLabelByIndex(params, 1);

  const getPrincipalLabel = (params) => {
    if (!params) return "-";

    const direct = params?.obstetraPrincipal;
    if (direct && (direct?.nome || direct?.username)) {
      const label = formatDoctorLabel(direct);
      if (label) return label;
    }

    const principalId =
      params?.obstetraPrincipalId ??
      params?.principalId ??
      (typeof direct?.id !== "undefined" ? direct.id : undefined);
    if (principalId) {
      const doc = doctorById.get(principalId);
      const label = formatDoctorLabel(doc);
      if (label) return label;
    }
    const nameStr = params?.obstetraPrincipalNome;
    if (typeof nameStr === "string" && nameStr.trim().length > 0) {
      return nameStr;
    }
    const userStr = params?.obstetraPrincipalUsername;
    if (typeof userStr === "string" && userStr.trim().length > 0) {
      return userStr;
    }
    return "-";
  };
  // Utilitário para parsear datas vindas em diferentes formatos
  const parseDateString = (value) => {
    if (!value) return null;
    const s = String(value).trim();
    // Recorta os 10 primeiros caracteres quando vier em ISO completo
    const s10 = s.length >= 10 ? s.slice(0, 10) : s;
    let d = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s10)) {
      // Formato YYYY-MM-DD
      d = new Date(`${s10}T00:00:00`);
    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(s10)) {
      // Formato DD/MM/YYYY
      const [dd, mm, yyyy] = s10.split("/");
      d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    } else {
      // Tentativa genérica
      d = new Date(s10);
    }
    if (isNaN(d.getTime())) return null;
    return d;
  };
  const router = useRouter();

  // Verifica se o usuário é ADMIN (fallback para localStorage durante carregamento)
  const isAdmin =
    (myProfile?.role && String(myProfile.role).toUpperCase() === "ADMIN") ||
    (typeof window !== "undefined" &&
      String(localStorage.getItem("role") || "").toUpperCase() === "ADMIN");

  // Cálculo de Idade Gestacional (IG) no frontend para exibição
  // Regras:
  // - Se DUM informada, IG = hoje - DUM
  // - Se não houver DUM, mas houver data de US e igUltrassom, IG = igUltrassom + (hoje - data US)
  // - Formato de saída: "X semanas" ou "X+Y semanas" quando houver dias
  const diffInDays = (from, to) => {
    const ms = to.getTime() - from.getTime();
    return Math.floor(ms / (1000 * 60 * 60 * 24));
  };
  const formatIG = (daysTotal) => {
    if (typeof daysTotal !== "number" || !isFinite(daysTotal) || daysTotal < 0)
      return null;
    const weeks = Math.floor(daysTotal / 7);
    const days = daysTotal % 7;
    if (days === 0) return `${weeks} semanas`;
    return `${weeks} semanas e ${days} ${days === 1 ? "dia" : "dias"}`;
  };
  const computeIG = (params) => {
    if (!params) return null;

    // Prioridade 1: Usar campos separados do backend (semanas e dias)
    if (params?.igSemanas !== undefined && params?.igDias !== undefined) {
      const semanas = params.igSemanas;
      const dias = params.igDias;
      if (dias === 0) return `${semanas} semanas`;
      return `${semanas} semanas e ${dias} ${dias === 1 ? "dia" : "dias"}`;
    }

    // Prioridade 2: Se vier igFormatada no formato antigo (ex: "29+5"), reformatar
    if (params?.igFormatada) {
      const match = params.igFormatada.match(/^(\d+)\+(\d+)/);
      if (match) {
        const semanas = parseInt(match[1]);
        const dias = parseInt(match[2]);
        if (dias === 0) return `${semanas} semanas`;
        return `${semanas} semanas e ${dias} ${dias === 1 ? "dia" : "dias"}`;
      }
      return params.igFormatada;
    }

    // Fallback: calcular localmente
    const today = new Date();
    const dum = parseDateString(params?.dataUltimaMenstruacao);
    if (dum) {
      const days = diffInDays(dum, today);
      return formatIG(days);
    }
    const usDate = parseDateString(params?.dataUltrassom);
    const igUs = params?.igUltrassom;
    if (usDate && typeof igUs === "number" && isFinite(igUs)) {
      const baseDays = Math.round(igUs * 7);
      const daysSince = diffInDays(usDate, today);
      return formatIG(baseDays + daysSince);
    }
    return null;
  };

  // Aplica filtro de mês e ano no lado do cliente se presente em externalFilters
  const displayPatients = Array.isArray(patients)
    ? patients.filter((params) => {
        // filtro por nome já é feito via refetch, mas mantemos a verificação local por segurança
        const matchesSearch = search
          ? (params?.nome || "").toLowerCase().includes(search.toLowerCase())
          : true;
        // filtro de mês e ano: para PARTO_FINALIZADO usar a data do parto; caso contrário usar DPP
        const monthFilter = externalFilters?.month;
        const yearFilter = externalFilters?.year;
        const rawDate =
          params?.status === "PARTO_FINALIZADO"
            ? params?.parto ??
              params?.dataParto ??
              params?.dpp ??
              params?.ultimaConsulta ??
              ""
            : params?.dpp ?? params?.ultimaConsulta ?? "";
        if (!rawDate && (monthFilter !== "all" || yearFilter !== "all"))
          return false;
        if (monthFilter === "all" && yearFilter === "all") return matchesSearch;
        const d = parseDateString(rawDate);
        if (!d) return false;
        const m = d.getMonth() + 1; // 1..12
        const y = d.getFullYear();
        const matchesMonth =
          !monthFilter || monthFilter === "all" || m === Number(monthFilter);
        const matchesYear =
          !yearFilter || yearFilter === "all" || y === Number(yearFilter);
        return matchesSearch && matchesMonth && matchesYear;
      })
    : [];

  return (
    <>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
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
                <TableHead>IG</TableHead>
                <TableHead>Data Provável do Parto </TableHead>
                <TableHead>Obstetra Principal</TableHead>
                <TableHead>Contrato Assinado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={7}>Carregando...</TableCell>
                </TableRow>
              )}
              {error && !loading && (
                <TableRow>
                  <TableCell colSpan={7} className="text-red-600">
                    Erro ao carregar pacientes
                  </TableCell>
                </TableRow>
              )}
              {!loading &&
                !error &&
                Array.isArray(displayPatients) &&
                displayPatients.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      Nenhum paciente encontrado
                    </TableCell>
                  </TableRow>
                )}
              {!loading &&
                !error &&
                Array.isArray(displayPatients) &&
                displayPatients.map((params, i) => (
                  <SheetTrigger asChild key={params?.id ?? `row-${i}`}>
                    <TableRow
                      key={params?.id ? `${params.id}-${i}` : `row-${i}`}
                      onClick={() => setSelected(params)}
                      className="cursor-pointer hover:bg-[#f8fafc] transition-all duration-200 animate-in fade-in-0 slide-in-from-bottom-1"
                    >
                      <TableCell className="text-[#2f4a64]">
                        {params?.nome ?? "-"}
                      </TableCell>
                      <TableCell key={`${params?.id ?? i}-idade`}>
                        {params?.idade ?? "-"}
                      </TableCell>
                      <TableCell>{params?.paridade ?? "-"}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs border ${
                            params?.status === "ATIVO"
                              ? "bg-[#cfe1d6] text-[#2f4a64]"
                              : "bg-[#e4d2c7] text-[#2f4a64]"
                          }`}
                        >
                          {params?.status ?? "-"}
                        </span>
                      </TableCell>
                      <TableCell>
                        {computeIG(params) ?? params?.ig ?? "-"}
                      </TableCell>
                      <TableCell>{params?.dpp ?? "-"}</TableCell>
                      <TableCell className="text-[#2f4a64]">
                        {getPrincipalLabel(params) ??
                          params?.obstetraPrincipalId ??
                          "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                            params?.contratoAssinado
                              ? "bg-green-100 text-green-700 border border-green-300"
                              : "bg-red-100 text-red-700 border border-red-300"
                          }`}
                        >
                          {params?.contratoAssinado ? "Sim" : "Não"}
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
              {/* Idade Gestacional */}
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 mb-0.5 rounded-full bg-[#eef2f7] flex items-center justify-center">
                  <ContactRound size={18} className="text-[#2f4a64]" />
                </div>
                <div className="flex-1 border-b pb-3">
                  <div className="text-xs text-[#64748b]">
                    Idade Gestacional
                  </div>
                  <div className="text-sm font-medium text-[#2f4a64]">
                    {computeIG(selected) ?? selected.ig ?? "-"}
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
                <div className="flex-1 border-b pb-3">
                  <div className="text-xs text-[#64748b]">Obstetra 2</div>
                  <div className="text-sm font-medium text-[#2f4a64]">
                    {getTeamLabelByIndex(selected, 0)}
                  </div>
                </div>
                <div className="flex-1 border-b pb-3">
                  <div className="text-xs text-[#64748b]">Obstetra 3</div>
                  <div className="text-sm font-medium text-[#2f4a64]">
                    {getTeamLabelByIndex(selected, 1)}
                  </div>
                </div>
                <div className="flex-1 border-b pb-3">
                  <div className="text-xs text-[#64748b]">Observações</div>
                  <div className="text-sm font-medium text-[#2f4a64]">
                    {selected.observacoes ?? "-"}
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
                      <div className="text-xs text-[#64748b]">
                        Data do Parto
                      </div>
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
                        {(() => {
                          const principalText = getPrincipalLabel(selected);
                          const principalId =
                            selected?.obstetraPrincipalId ??
                            selected?.principalId ??
                            selected?.obstetraPrincipal?.id ??
                            undefined;

                          const teamIds = Array.isArray(selected?.obstetrasIds)
                            ? selected.obstetrasIds
                            : [];
                          const filteredIds = principalId
                            ? teamIds.filter((id) => id !== principalId)
                            : teamIds;

                          const teamText =
                            filteredIds.length > 0
                              ? filteredIds
                                  .map((id) => {
                                    const doc = doctorById.get(id);
                                    return formatDoctorLabel(doc) || String(id);
                                  })
                                  .join(", ")
                              : "";

                          const parts = [];
                          if (principalText && principalText !== "-")
                            parts.push(`${principalText}`);
                          if (teamText) parts.push(`Equipe: ${teamText}`);

                          return parts.length > 0 ? parts.join(" | ") : "-";
                        })()}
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
                {isAdmin && (
                  <Button
                    variant="ghost"
                    className="cursor-pointer inline-flex items-center justify-center rounded-md border border-red-300 text-red-600 px-4 py-2 text-sm font-medium hover:bg-red-50"
                    disabled={deleting}
                    onClick={() => {
                      setSheetOpen(false);
                      setShowDeleteConfirm(true);
                    }}
                  >
                    Excluir
                  </Button>
                )}
              </SheetFooter>
              <ToastContainer position="top-right" />
            </div>
          ) : (
            <div className="mt-6 text-sm text-[#64748b]">
              Selecione uma linha da tabela para visualizar os detalhes.
            </div>
          )}
        </SheetContent>
      </Sheet>
      <ConfirmModal
        open={showDeleteConfirm}
        onOpenChange={(v) => setShowDeleteConfirm(v)}
        title="Excluir paciente"
        description="Tem certeza que deseja excluir este paciente? Esta ação não pode ser desfeita."
        loading={deleting}
        onConfirm={async () => {
          if (!selected?.id) return;
          try {
            await remove(selected.id);
            toast.success("Paciente excluído com sucesso.");
            setSelected(null);
            setShowDeleteConfirm(false);
            await refetch?.();
          } catch (err) {
            const msg =
              err?.response?.data?.message ||
              err?.response?.data?.error ||
              "Falha ao excluir paciente.";
            toast.error(msg);
          }
        }}
      />
    </>
  );
}
