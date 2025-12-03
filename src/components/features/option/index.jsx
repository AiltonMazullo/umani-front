"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { usePatientsContext } from "@/context/PatientsContext.jsx";
import { useMyProfile } from "@/hooks/useDoctors";
import { AnimatePresence, motion } from "framer-motion";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast, ToastContainer } from "react-toastify";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectValue,
  SelectLabel,
} from "@/components/ui/select";
import { useDoctorsList } from "@/hooks/useDoctors";
import "react-toastify/dist/ReactToastify.css";

export default function Option({ initialData = null, mode = "create" }) {
  const normalizeStatus = (s) => {
    if (!s) return "";
    const v = String(s).trim().toUpperCase();
    if (v === "ATIVO" || v === "ATIVA") return "ATIVO";
    if (v === "PARTO_FINALIZADO" || v === "PARTO FINALIZADO")
      return "PARTO_FINALIZADO";
    return v;
  };
  const [status, setStatus] = useState(
    normalizeStatus(initialData?.status) || ""
  );
  const [principalId, setPrincipalId] = useState(
    initialData?.obstetraPrincipalId
      ? String(initialData.obstetraPrincipalId)
      : ""
  );
  // Equipe: obstetra 2 (obrigatória) e obstetra 3 (opcional)
  const [obstetra2Id, setObstetra2Id] = useState(
    Array.isArray(initialData?.obstetrasIds) && initialData.obstetrasIds[0]
      ? String(initialData.obstetrasIds[0])
      : ""
  );
  const [obstetra3Id, setObstetra3Id] = useState(
    Array.isArray(initialData?.obstetrasIds) && initialData.obstetrasIds[1]
      ? String(initialData.obstetrasIds[1])
      : ""
  );
  // Observações (opcional)
  const [observacoes, setObservacoes] = useState(
    initialData?.observacoes ? String(initialData.observacoes) : ""
  );
  // Controle local para ajudar UX do IG por Ultrassom
  const [usDate, setUsDate] = useState(
    initialData?.dataUltrassom ? toInputDate(initialData.dataUltrassom) : ""
  );
  // Controle local para DUM e IG de Ultrassom para exibir prévia da IG ao usuário
  const [dumDate, setDumDate] = useState(
    initialData?.dataUltimaMenstruacao
      ? toInputDate(initialData.dataUltimaMenstruacao)
      : ""
  );
  const [igUsInput, setIgUsInput] = useState(
    typeof initialData?.igUltrassom === "number"
      ? String(initialData.igUltrassom)
      : ""
  );

  // Utilitários locais para cálculo de IG (para exibição somente)
  const parseDateString = (value) => {
    if (!value) return null;
    const s = String(value).trim();
    const s10 = s.length >= 10 ? s.slice(0, 10) : s;
    let d = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s10)) {
      d = new Date(`${s10}T00:00:00`);
    } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(s10)) {
      const [dd, mm, yyyy] = s10.split("/");
      d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    } else {
      d = new Date(s10);
    }
    if (isNaN(d.getTime())) return null;
    return d;
  };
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
    return `${weeks}+${days} semanas`;
  };
  const computeIGPreview = () => {
    const today = new Date();
    const dum = parseDateString(dumDate);
    if (dum) {
      const days = diffInDays(dum, today);
      return formatIG(days);
    }
    const us = parseDateString(usDate);
    const igUs = igUsInput ? Number(igUsInput) : NaN;
    if (us && !Number.isNaN(igUs)) {
      const baseDays = Math.round(igUs * 7);
      const daysSince = diffInDays(us, today);
      return formatIG(baseDays + daysSince);
    }
    return null;
  };
  const router = useRouter();
  const { createPatient, updatePatient } = usePatientsContext();
  const { data: myProfile } = useMyProfile();
  const { data: doctors, loading: doctorsLoading } = useDoctorsList();
  const isAdmin = myProfile?.role === "ADMIN";

  useEffect(() => {
    if (initialData?.status && !status) {
      setStatus(normalizeStatus(initialData.status));
    }
    // Preencher automaticamente com a médica logada quando não há principal definido
    if (!principalId) {
      const existingPrincipalId =
        initialData?.obstetraPrincipalId || initialData?.obstetraPrincipal?.id;
      if (existingPrincipalId) {
        setPrincipalId(String(existingPrincipalId));
      } else if (myProfile?.id) {
        setPrincipalId(String(myProfile.id));
      }
    }
  }, [initialData, status, principalId, myProfile?.id]);

  const getDateString = (v) => {
    if (!v) return undefined;
    const s = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    return s;
  };
  const toInputDate = (v) => {
    if (!v) return "";
    const s = String(v);
    // aceita ISO completo e recorta
    if (s.length >= 10) return s.slice(0, 10);
    return s;
  };

  const formatDoctorLabel = (doc) => {
    if (!doc) return "";
    const nome = doc?.nome ? String(doc.nome).trim() : "";
    const username = doc?.username ? String(doc.username).trim() : "";
    // Evita duplicar quando nome === username (ex.: ADMIN)
    if (nome) return nome;
    if (username) return username;
    return String(doc?.id || "");
  };

  const uniqueDoctors = useMemo(() => {
    if (!Array.isArray(doctors)) return [];

    return doctors
      .filter((d) => d?.id) // remove sem id
      .filter((d) => d.id !== myProfile?.id) // remove médica logada
      .filter(
        (doctor, index, self) =>
          index === self.findIndex((d) => d.id === doctor.id)
      ); // remove duplicados
  }, [doctors, myProfile?.id]);

  // Lista para equipe (obstetra 2/3): inclui todos os médicos (inclusive a médica logada), exceto a obstetra principal selecionada
  const teamDoctors = useMemo(() => {
    if (!Array.isArray(doctors)) return [];
    const principal =
      principalId ||
      initialData?.obstetraPrincipalId ||
      initialData?.obstetraPrincipal?.id ||
      null;
    return doctors
      .filter((d) => d?.id)
      .filter((d) => String(d.id) !== String(principal || ""))
      .filter(
        (doctor, index, self) =>
          index === self.findIndex((d) => d.id === doctor.id)
      );
  }, [doctors, principalId, initialData]);

  // Resolve rótulo inicial da obstetra principal para exibir no placeholder
  const initialPrincipalLabel = useMemo(() => {
    const direct = initialData?.obstetraPrincipal;
    if (direct && (direct?.nome || direct?.username)) {
      return formatDoctorLabel(direct);
    }
    const id =
      initialData?.obstetraPrincipalId || initialData?.obstetraPrincipal?.id;
    if (id && Array.isArray(doctors)) {
      const doc = doctors.find((d) => String(d?.id) === String(id));
      if (doc) return formatDoctorLabel(doc);
    }
    const nameStr = initialData?.obstetraPrincipalNome;
    if (typeof nameStr === "string" && nameStr.trim()) return nameStr;
    const userStr = initialData?.obstetraPrincipalUsername;
    if (typeof userStr === "string" && userStr.trim()) return userStr;
    return undefined;
  }, [initialData, doctors]);

  // Garante que a obstetra atual apareça na lista, mesmo se não vier de useDoctorsList
  const currentPrincipal = useMemo(() => {
    const id =
      principalId ||
      initialData?.obstetraPrincipalId ||
      initialData?.obstetraPrincipal?.id;
    if (!id) return null;
    // Se já existe nos doctors, retorna esse
    const fromList = Array.isArray(doctors)
      ? doctors.find((d) => String(d?.id) === String(id))
      : null;
    if (fromList) return fromList;
    // Fallback construído a partir dos dados do paciente
    return {
      id: String(id),
      nome:
        initialData?.obstetraPrincipal?.nome ||
        initialData?.obstetraPrincipalNome ||
        undefined,
      username:
        initialData?.obstetraPrincipal?.username ||
        initialData?.obstetraPrincipalUsername ||
        undefined,
    };
  }, [principalId, initialData, doctors]);

  // Garante que obstetra 2/3 atuais apareçam na lista mesmo se não vierem do useDoctorsList
  const currentObstetra2 = useMemo(() => {
    const id =
      obstetra2Id ||
      (Array.isArray(initialData?.obstetrasIds)
        ? initialData.obstetrasIds[0]
        : undefined);
    if (!id) return null;
    const fromList = Array.isArray(doctors)
      ? doctors.find((d) => String(d?.id) === String(id))
      : null;
    if (fromList) return fromList;
    return { id: String(id) };
  }, [obstetra2Id, initialData, doctors]);

  const currentObstetra3 = useMemo(() => {
    const id =
      obstetra3Id ||
      (Array.isArray(initialData?.obstetrasIds)
        ? initialData.obstetrasIds[1]
        : undefined);
    if (!id) return null;
    const fromList = Array.isArray(doctors)
      ? doctors.find((d) => String(d?.id) === String(id))
      : null;
    if (fromList) return fromList;
    return { id: String(id) };
  }, [obstetra3Id, initialData, doctors]);

  const toCsvArray = (v) => {
    if (!v) return [];
    return String(v)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      if (!status) {
        toast.error("Selecione o status da gestação.");
        return;
      }

      // Campos para cálculo automático de IG (frontend apenas envia dados base)
      const dumVal = getDateString(fd.get("dataUltimaMenstruacao"));
      const usDateVal = getDateString(fd.get("dataUltrassom"));
      const igUsRaw = fd.get("igUltrassom");
      const igUsVal = igUsRaw ? parseFloat(igUsRaw.toString()) : undefined;

      const common = {
        status,
        nome: fd.get("nome")?.toString().trim() || "",
        idade: fd.get("idade")?.toString().trim() || "",
        paridade: fd.get("paridade")?.toString().trim() || "",
        // Se for MEDICA, o principal é fixo como a própria médica logada
        obstetraPrincipalId: isAdmin
          ? principalId ||
            initialData?.obstetraPrincipalId ||
            initialData?.obstetraPrincipal?.id ||
            ""
          : myProfile?.id ||
            principalId ||
            initialData?.obstetraPrincipalId ||
            initialData?.obstetraPrincipal?.id ||
            "",
        dpp: getDateString(fd.get("dpp")),
        contratoEntregue: Boolean(fd.get("contratoEntregue")),
        contratoAssinado: Boolean(fd.get("contratoAssinado")),
        apaRealizada: Boolean(fd.get("apaRealizada")),
        // contrato define comorbidades como STRING
        comorbidades: fd.get("comorbidades")?.toString().trim() || "",
        observacoes: (
          fd.get("observacoes")?.toString() ||
          observacoes ||
          ""
        ).trim(),
        // Para cálculo automático de IG no backend (não enviar 'ig')
        dataUltimaMenstruacao: dumVal || undefined,
        dataUltrassom: usDateVal || undefined,
        igUltrassom: Number.isNaN(igUsVal) ? undefined : igUsVal,
      };

      let payload = common;

      // Validar Obstetra 2 (obrigatória) e preparar equipe (obstetrasIds)
      const obst2 = obstetra2Id?.toString().trim() || "";
      const obst3 = obstetra3Id?.toString().trim() || "";
      if (!obst2) {
        toast.error("Obstetra 2 é obrigatória.");
        return;
      }
      const equipeIds = [obst2, ...(obst3 ? [obst3] : [])];

      if (status === "PARTO_FINALIZADO") {
        const viaPartoVal = fd.get("viaParto")?.toString().trim() || "";
        const partoVal = getDateString(fd.get("parto"));
        const hospitalVal = fd.get("hospital")?.toString().trim() || "";
        const dppVal = getDateString(fd.get("dpp"));

        // Regras mínimas para PARTO_FINALIZADO (prováveis obrigatórios)
        if (!viaPartoVal) {
          toast.error("Via de parto é obrigatória.");
          return;
        }
        if (!partoVal) {
          toast.error("Data do parto é obrigatória.");
          return;
        }
        if (!hospitalVal) {
          toast.error("Hospital é obrigatório.");
          return;
        }
        if (!dppVal) {
          toast.error("DPP é obrigatória.");
          return;
        }

        payload = {
          ...common,
          inducao: fd.get("inducao")?.toString().trim() || undefined,
          viaParto: viaPartoVal,
          cesarianaCausa: fd.get("cesarianaCausa")?.toString().trim() || null,
          parto: partoVal,
          hospital: hospitalVal,
          // incluir obstetrasIds: [obstetra2Id, obstetra3Id?]
          obstetrasIds: equipeIds,
          // garantir DPP presente
          dpp: dppVal,
          anestesista: fd.get("anestesista")?.toString().trim() || undefined,
          analgesia: fd.get("analgesia")?.toString().trim() || undefined,
          pediatra: fd.get("pediatra")?.toString().trim() || undefined,
          doula: fd.get("doula")?.toString().trim() || undefined,
        };
      } else {
        // Para ATIVO também enviamos equipe
        payload = {
          ...common,
          obstetrasIds: equipeIds,
        };
      }

      // Validações mínimas
      if (!payload.nome) {
        toast.error("Nome é obrigatório.");
        return;
      }
      if (!payload.idade) {
        toast.error("Idade é obrigatória.");
        return;
      }
      if (!payload.obstetraPrincipalId) {
        toast.error("Obstetra Principal (UUID) é obrigatório.");
        return;
      }

      if (mode === "edit" && initialData?.id) {
        await updatePatient(initialData.id, payload);
        toast.success("Paciente atualizado com sucesso.");
      } else {
        await createPatient(payload);
        toast.success("Paciente criado com sucesso.");
      }
      // Após salvar, voltamos para a lista
      router.push("/patients");
    } catch (err) {
      console.error(err);
      const backendMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === "string" ? err.response.data : null);
      toast.error(
        backendMsg ||
          "Falha ao criar paciente. Verifique os dados e tente novamente."
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full mx-auto rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)] p-4"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="status">Status da gestação</Label>
        <NativeSelect
          id="status"
          className="cursor-pointer"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <NativeSelectOption value="">Selecione o status</NativeSelectOption>
          <NativeSelectOption value="ATIVO">Ativo</NativeSelectOption>
          <NativeSelectOption value="PARTO_FINALIZADO">
            Parto Finalizado
          </NativeSelectOption>
        </NativeSelect>
        {status && (
          <p className="text-sm text-[#6b7280] mt-1">
            Status selecionado:{" "}
            {status === "ATIVO" ? "Ativo" : "Parto Finalizado"}
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {status === "ATIVO" && (
          <motion.div
            key="ativo"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="nome">Nome</Label>
              <Input
                id="nome"
                name="nome"
                placeholder=""
                defaultValue={initialData?.nome ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="idade">Idade</Label>
              <Input
                id="idade"
                name="idade"
                type="number"
                min={0}
                placeholder=""
                defaultValue={initialData?.idade ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="paridade">Paridade</Label>
              <Input
                id="paridade"
                name="paridade"
                placeholder=""
                defaultValue={initialData?.paridade ?? ""}
              />
            </div>
            {/* Obstetra principal - Select */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetraPrincipalId">Obstetra Principal</Label>
              <Select
                value={principalId}
                onValueChange={(v) => setPrincipalId(v)}
                // disabled={doctorsLoading || !isAdmin}
              >
                <SelectTrigger id="obstetraPrincipalId" className="w-full">
                  <SelectValue
                    placeholder={
                      !isAdmin
                        ? formatDoctorLabel(myProfile) || "Você (fixo)"
                        : initialPrincipalLabel || "Selecione a obstetra"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {/* Quando MEDICA, exibimos apenas informação de que está fixo */}
                    {!isAdmin ? (
                      myProfile?.id ? (
                        <SelectItem
                          key={`self-fixed-${myProfile.id}`}
                          value={String(myProfile.id)}
                        >
                          {formatDoctorLabel(myProfile) || "Você"}
                        </SelectItem>
                      ) : null
                    ) : (
                      <>
                        {/* Garante que a obstetra cadastrada apareça na lista */}
                        {currentPrincipal &&
                          String(currentPrincipal?.id) !==
                            String(myProfile?.id) &&
                          !uniqueDoctors.some(
                            (d) =>
                              String(d?.id) === String(currentPrincipal?.id)
                          ) && (
                            <SelectItem
                              key={`current-${currentPrincipal.id}`}
                              value={String(currentPrincipal.id)}
                            >
                              {formatDoctorLabel(currentPrincipal) ||
                                String(currentPrincipal.id)}
                            </SelectItem>
                          )}
                        {/* Option "Você" como disponível, mas não é fallback automático */}
                        {myProfile?.id && (
                          <SelectItem
                            key={`self-${myProfile.id}`}
                            value={String(myProfile.id)}
                          >
                            {formatDoctorLabel(myProfile) || "Você"}
                          </SelectItem>
                        )}
                        {uniqueDoctors.map((doc) => (
                          <SelectItem
                            key={`doc-${doc?.id}`}
                            value={String(doc?.id)}
                          >
                            {formatDoctorLabel(doc)}
                          </SelectItem>
                        ))}
                      </>
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {/* Informação auxiliar para MEDICA */}
              {!isAdmin && (
                <div className="text-xs text-[#64748b]">
                  Obstetra principal fixo como a usuária logada.
                </div>
              )}
            </div>
            {/* Obstetra 2 (Obrigatória) */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetra2Id">Obstetra 2 (obrigatória)</Label>
              <Select
                value={obstetra2Id}
                onValueChange={(v) => setObstetra2Id(v)}
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetra2Id" className="w-full">
                  <SelectValue placeholder="Selecione a obstetra 2" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {currentObstetra2 &&
                      !teamDoctors.some(
                        (d) => String(d?.id) === String(currentObstetra2?.id)
                      ) && (
                        <SelectItem
                          key={`obst2-${currentObstetra2.id}`}
                          value={String(currentObstetra2.id)}
                        >
                          {formatDoctorLabel(currentObstetra2) ||
                            String(currentObstetra2.id)}
                        </SelectItem>
                      )}
                    {teamDoctors.map((doc) => (
                      <SelectItem
                        key={`team-${doc?.id}`}
                        value={String(doc?.id)}
                      >
                        {formatDoctorLabel(doc)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            {/* Obstetra 3 (Opcional) */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetra3Id">Obstetra 3 (opcional)</Label>
              <Select
                value={obstetra3Id}
                onValueChange={(v) => setObstetra3Id(v)}
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetra3Id" className="w-full">
                  <SelectValue placeholder="Selecione a obstetra 3 (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {currentObstetra3 &&
                      !teamDoctors.some(
                        (d) => String(d?.id) === String(currentObstetra3?.id)
                      ) && (
                        <SelectItem
                          key={`obst3-${currentObstetra3.id}`}
                          value={String(currentObstetra3.id)}
                        >
                          {formatDoctorLabel(currentObstetra3) ||
                            String(currentObstetra3.id)}
                        </SelectItem>
                      )}
                    {teamDoctors.map((doc) => (
                      <SelectItem
                        key={`team3-${doc?.id}`}
                        value={String(doc?.id)}
                      >
                        {formatDoctorLabel(doc)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dpp">DPP</Label>
              <Input
                id="dpp"
                name="dpp"
                type="date"
                placeholder=""
                defaultValue={toInputDate(initialData?.dpp)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoEntregue"
                name="contratoEntregue"
                className="cursor-pointer"
                defaultChecked={Boolean(initialData?.contratoEntregue)}
              />
              <Label htmlFor="contratoEntregue">Contrato Entregue</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoAssinado"
                name="contratoAssinado"
                className="cursor-pointer"
                defaultChecked={Boolean(initialData?.contratoAssinado)}
              />
              <Label htmlFor="contratoAssinado">Contrato Assinado</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="apaRealizada"
                name="apaRealizada"
                className="cursor-pointer"
                defaultChecked={Boolean(initialData?.apaRealizada)}
              />
              <Label htmlFor="apaRealizada">APA Realizada</Label>
            </div>
            {/* IG (Idade Gestacional) - cálculo automático via DUM/Ultrassom */}
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 border border-[#e5e7eb] rounded-md p-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltimaMenstruacao">
                  DUM (Data da Última Menstruação)
                </Label>
                <Input
                  id="dataUltimaMenstruacao"
                  name="dataUltimaMenstruacao"
                  type="date"
                  placeholder=""
                  defaultValue={toInputDate(initialData?.dataUltimaMenstruacao)}
                  onChange={(e) => setDumDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltrassom">Data do Ultrassom</Label>
                <Input
                  id="dataUltrassom"
                  name="dataUltrassom"
                  type="date"
                  placeholder=""
                  defaultValue={toInputDate(initialData?.dataUltrassom)}
                  onChange={(e) => setUsDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="igUltrassom">IG no Ultrassom (semanas)</Label>
                <Input
                  id="igUltrassom"
                  name="igUltrassom"
                  type="number"
                  step="0.1"
                  placeholder="Ex: 35.5"
                  defaultValue={initialData?.igUltrassom ?? ""}
                  onChange={(e) => setIgUsInput(e.target.value)}
                  disabled={!usDate}
                />
              </div>
              {/* Prévia ao usuário: IG atual calculada (somente exibição) */}
              <div className="col-span-1 md:col-span-3 text-xs text-[#2f4a64]">
                {(() => {
                  const preview = computeIGPreview();
                  return preview ? `Prévia IG atual: ${preview}` : "";
                })()}
              </div>
              <div className="col-span-1 md:col-span-3 text-xs text-[#64748b]">
                Preencha DUM ou Ultrassom. Se ambos informados, DUM tem
                prioridade. A IG é calculada automaticamente pelo sistema e não
                precisa ser enviada. O campo "IG no Ultrassom" refere-se à IG
                registrada no laudo do exame (não é a IG atual) e só deve ser
                preenchido se houver data de ultrassom.
              </div>
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="comorbidades">Comorbidades</Label>
              <Input
                id="comorbidades"
                name="comorbidades"
                placeholder=""
                defaultValue={initialData?.comorbidades ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="observacoes">Observações (opcional)</Label>
              <textarea
                id="observacoes"
                name="observacoes"
                className="w-full min-h-[80px] rounded-md border border-[#e5e7eb] p-2 focus-visible:outline-none focus-visible:ring-0"
                placeholder="Observações da paciente..."
                defaultValue={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>
          </motion.div>
        )}

        {status === "PARTO_FINALIZADO" && (
          <motion.div
            key="finalizado"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="nome">Nome</Label>
              <Input
                id="nome"
                name="nome"
                placeholder=""
                defaultValue={initialData?.nome ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="idade">Idade</Label>
              <Input
                id="idade"
                name="idade"
                type="number"
                min={0}
                placeholder=""
                defaultValue={initialData?.idade ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="paridade">Paridade</Label>
              <Input
                id="paridade"
                name="paridade"
                placeholder=""
                defaultValue={initialData?.paridade ?? ""}
              />
            </div>
            {/* Obstetra principal - Select */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetraPrincipalId">Obstetra Principal</Label>
              <Select
                value={principalId}
                onValueChange={(v) => setPrincipalId(v)}
                disabled={doctorsLoading || !isAdmin}
              >
                <SelectTrigger id="obstetraPrincipalId" className="w-full">
                  <SelectValue
                    placeholder={
                      !isAdmin
                        ? formatDoctorLabel(myProfile) || "Você (fixo)"
                        : initialPrincipalLabel || "Selecione a obstetra"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {/* Quando MEDICA, exibimos apenas informação de que está fixo */}
                    {!isAdmin ? (
                      myProfile?.id ? (
                        <SelectItem
                          key={`self-fixed-${myProfile.id}`}
                          value={String(myProfile.id)}
                        >
                          {formatDoctorLabel(myProfile) || "Você"}
                        </SelectItem>
                      ) : null
                    ) : (
                      <>
                        {/* Garante que a obstetra cadastrada apareça na lista */}
                        {currentPrincipal &&
                          String(currentPrincipal?.id) !==
                            String(myProfile?.id) &&
                          !uniqueDoctors.some(
                            (d) =>
                              String(d?.id) === String(currentPrincipal?.id)
                          ) && (
                            <SelectItem
                              key={`current-${currentPrincipal.id}`}
                              value={String(currentPrincipal.id)}
                            >
                              {formatDoctorLabel(currentPrincipal) ||
                                String(currentPrincipal.id)}
                            </SelectItem>
                          )}
                        {/* Option "Você" como disponível, mas não é fallback automático */}
                        {myProfile?.id && (
                          <SelectItem
                            key={`self-${myProfile.id}`}
                            value={String(myProfile.id)}
                          >
                            {formatDoctorLabel(myProfile) || "Você"}
                          </SelectItem>
                        )}
                        {uniqueDoctors.map((doc) => (
                          <SelectItem
                            key={`doc-${doc?.id}`}
                            value={String(doc?.id)}
                          >
                            {formatDoctorLabel(doc)}
                          </SelectItem>
                        ))}
                      </>
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {/* Informação auxiliar para MEDICA */}
              {!isAdmin && (
                <div className="text-xs text-[#64748b]">
                  Obstetra principal fixo como a usuária logada.
                </div>
              )}
            </div>
            {/* Obstetra 2 (Obrigatória) */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetra2Id">Obstetra 2 (obrigatória)</Label>
              <Select
                value={obstetra2Id}
                onValueChange={(v) => setObstetra2Id(v)}
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetra2Id" className="w-full">
                  <SelectValue placeholder="Selecione a obstetra 2" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {currentObstetra2 &&
                      !teamDoctors.some(
                        (d) => String(d?.id) === String(currentObstetra2?.id)
                      ) && (
                        <SelectItem
                          key={`obst2-${currentObstetra2.id}`}
                          value={String(currentObstetra2.id)}
                        >
                          {formatDoctorLabel(currentObstetra2) ||
                            String(currentObstetra2.id)}
                        </SelectItem>
                      )}
                    {teamDoctors.map((doc) => (
                      <SelectItem
                        key={`team-${doc?.id}`}
                        value={String(doc?.id)}
                      >
                        {formatDoctorLabel(doc)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            {/* Obstetra 3 (Opcional) */}
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetra3Id">Obstetra 3 (opcional)</Label>
              <Select
                value={obstetra3Id}
                onValueChange={(v) => setObstetra3Id(v)}
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetra3Id" className="w-full">
                  <SelectValue placeholder="Selecione a obstetra 3 (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {currentObstetra3 &&
                      !teamDoctors.some(
                        (d) => String(d?.id) === String(currentObstetra3?.id)
                      ) && (
                        <SelectItem
                          key={`obst3-${currentObstetra3.id}`}
                          value={String(currentObstetra3.id)}
                        >
                          {formatDoctorLabel(currentObstetra3) ||
                            String(currentObstetra3.id)}
                        </SelectItem>
                      )}
                    {teamDoctors.map((doc) => (
                      <SelectItem
                        key={`team3-${doc?.id}`}
                        value={String(doc?.id)}
                      >
                        {formatDoctorLabel(doc)}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dpp">DPP</Label>
              <Input
                id="dpp"
                name="dpp"
                type="date"
                placeholder=""
                defaultValue={toInputDate(initialData?.dpp)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoEntregue"
                name="contratoEntregue"
                className="cursor-pointer"
                defaultChecked={Boolean(initialData?.contratoEntregue)}
              />
              <Label htmlFor="contratoEntregue">Contrato Entregue</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoAssinado"
                name="contratoAssinado"
                className="cursor-pointer"
                defaultChecked={Boolean(initialData?.contratoAssinado)}
              />
              <Label htmlFor="contratoAssinado">Contrato Assinado</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="apaRealizada"
                name="apaRealizada"
                className="cursor-pointer"
                defaultChecked={Boolean(initialData?.apaRealizada)}
              />
              <Label htmlFor="apaRealizada">APA Realizada</Label>
            </div>
            {/* IG (Idade Gestacional) - cálculo automático via DUM/Ultrassom (opcional em parto finalizado) */}
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 border border-[#e5e7eb] rounded-md p-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltimaMenstruacao">
                  DUM (Data da Última Menstruação)
                </Label>
                <Input
                  id="dataUltimaMenstruacao"
                  name="dataUltimaMenstruacao"
                  type="date"
                  placeholder=""
                  defaultValue={toInputDate(initialData?.dataUltimaMenstruacao)}
                  onChange={(e) => setDumDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltrassom">Data do Ultrassom</Label>
                <Input
                  id="dataUltrassom"
                  name="dataUltrassom"
                  type="date"
                  placeholder=""
                  defaultValue={toInputDate(initialData?.dataUltrassom)}
                  onChange={(e) => setUsDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="igUltrassom">IG no Ultrassom (semanas)</Label>
                <Input
                  id="igUltrassom"
                  name="igUltrassom"
                  type="number"
                  step="0.1"
                  placeholder="Ex: 35.5"
                  defaultValue={initialData?.igUltrassom ?? ""}
                  onChange={(e) => setIgUsInput(e.target.value)}
                  disabled={!usDate}
                />
              </div>
              {/* Prévia ao usuário: IG atual calculada (somente exibição) */}
              <div className="col-span-1 md:col-span-3 text-xs text-[#2f4a64]">
                {(() => {
                  const preview = computeIGPreview();
                  return preview ? `Prévia IG atual: ${preview}` : "";
                })()}
              </div>
              <div className="col-span-1 md:col-span-3 text-xs text-[#64748b]">
                Em parto finalizado, a IG pode não ser tão relevante, mas será
                calculada automaticamente se os dados forem informados. "IG no
                Ultrassom" refere-se à IG no laudo do exame e só deve ser
                preenchido se houver data de ultrassom.
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="inducao">Indução</Label>
              <Input
                id="inducao"
                name="inducao"
                placeholder=""
                defaultValue={initialData?.inducao ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="viaParto">Via de Parto</Label>
              <Input
                id="viaParto"
                name="viaParto"
                placeholder=""
                defaultValue={initialData?.viaParto ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cesarianaCausa">Causa da Cesariana</Label>
              <Input
                id="cesarianaCausa"
                name="cesarianaCausa"
                placeholder=""
                defaultValue={initialData?.cesarianaCausa ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="parto">Data do Parto</Label>
              <Input
                id="parto"
                name="parto"
                type="date"
                placeholder=""
                defaultValue={toInputDate(initialData?.parto)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="hospital">Hospital</Label>
              <Input
                id="hospital"
                name="hospital"
                placeholder=""
                defaultValue={initialData?.hospital ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="parto">Data da última consulta</Label>
              <Input
                id="consulta"
                name="consulta"
                type="date"
                placeholder=""
                defaultValue={toInputDate(initialData?.ultimaConsulta)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="anestesista">Anestesista</Label>
              <Input
                id="anestesista"
                name="anestesista"
                placeholder=""
                defaultValue={initialData?.anestesista ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="analgesia">Analgesia</Label>
              <Input
                id="analgesia"
                name="analgesia"
                placeholder=""
                defaultValue={initialData?.analgesia ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="pediatra">Pediatra</Label>
              <Input
                id="pediatra"
                name="pediatra"
                placeholder=""
                defaultValue={initialData?.pediatra ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="doula">Doula</Label>
              <Input
                id="doula"
                name="doula"
                placeholder=""
                defaultValue={initialData?.doula ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="comorbidades">Comorbidades</Label>
              <Input
                id="comorbidades"
                name="comorbidades"
                placeholder=""
                defaultValue={initialData?.comorbidades ?? ""}
              />
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="observacoes">Observações (opcional)</Label>
              <textarea
                id="observacoes"
                name="observacoes"
                className="w-full min-h-[80px] rounded-md border border-[#e5e7eb] p-2 focus-visible:outline-none focus-visible:ring-0"
                placeholder="Observações da paciente..."
                defaultValue={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          className="cursor-pointer inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90"
        >
          {mode === "edit" ? "Salvar alterações" : "Inserir"}
        </button>
      </div>
      <ToastContainer position="top-right" />
    </form>
  );
}
