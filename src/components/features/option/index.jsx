"use client";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { usePatientsContext } from "@/context/PatientsContext.jsx";
import { getPatientByIdService } from "@/services/patientsService";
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

// Utils
import { toInputDate, getDateString } from "@/lib/date";
import {
  normalizeStatus,
  formatDoctorLabel,
  computeIGPreview,
} from "@/lib/patient";

export default function Option({ initialData = null, mode = "create" }) {
  // ============================================================================
  // ESTADOS
  // ============================================================================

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
  const [usDate, setUsDate] = useState(() =>
    initialData?.dataUltrassom ? toInputDate(initialData.dataUltrassom) : ""
  );
  const [dumDate, setDumDate] = useState(() =>
    initialData?.dataUltimaMenstruacao
      ? toInputDate(initialData.dataUltimaMenstruacao)
      : ""
  );
  const [igUsInput, setIgUsInput] = useState(() => {
    const v = initialData?.igUltrassom;
    if (typeof v === "number" && isFinite(v)) return String(v);
    if (typeof v === "string" && v.trim()) return v.trim();
    return "";
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ============================================================================
  // HOOKS E CONTEXTOS
  // ============================================================================

  const router = useRouter();
  const { createPatient, updatePatient } = usePatientsContext();
  const { data: myProfile } = useMyProfile();
  const { data: doctors, loading: doctorsLoading } = useDoctorsList();

  // ============================================================================
  // FUNÇÕES QUE DEPENDEM DE ESTADOS
  // ============================================================================

  const computeIG = () => computeIGPreview(dumDate, usDate, igUsInput);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  // ============================================================================
  // MEMOS
  // ============================================================================

  const allDoctors = useMemo(() => {
    if (!Array.isArray(doctors)) return [];
    return doctors
      .filter((d) => d?.id)
      .filter(
        (doctor, index, self) =>
          index === self.findIndex((d) => d.id === doctor.id)
      );
  }, [doctors]);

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

  const currentPrincipal = useMemo(() => {
    const id =
      principalId ||
      initialData?.obstetraPrincipalId ||
      initialData?.obstetraPrincipal?.id;
    if (!id) return null;
    const fromList = Array.isArray(doctors)
      ? doctors.find((d) => String(d?.id) === String(id))
      : null;
    if (fromList) return fromList;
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

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    try {
      setIsSubmitting(true);
      if (!status) {
        toast.error("Selecione o status da gestação.");
        return;
      }

      // Usar os estados diretamente para garantir que os valores estejam corretos
      const dumVal = dumDate ? getDateString(dumDate) : undefined;
      let usDateVal = usDate ? getDateString(usDate) : undefined;
      let igUsVal =
        igUsInput && igUsInput.trim() !== ""
          ? parseFloat(igUsInput)
          : undefined;
      if (dumVal) {
        usDateVal = undefined;
        igUsVal = undefined;
      }

      const idadeRaw = fd.get("idade")?.toString()?.trim();
      const idadeNum =
        idadeRaw && idadeRaw !== "" && !Number.isNaN(Number(idadeRaw))
          ? Number(idadeRaw)
          : undefined;

      const common = {
        status,
        nome: fd.get("nome")?.toString()?.trim() || "",
        idade: idadeNum,
        paridade: fd.get("paridade")?.toString()?.trim() || "",
        obstetraPrincipalId:
          principalId ||
          initialData?.obstetraPrincipalId ||
          initialData?.obstetraPrincipal?.id ||
          (myProfile?.id ? String(myProfile.id) : ""),
        obstetraPrincipalUsername:
          (currentPrincipal?.username && String(currentPrincipal.username)) ||
          (initialData?.obstetraPrincipalUsername
            ? String(initialData.obstetraPrincipalUsername)
            : undefined),
        dpp: getDateString(fd.get("dpp")),
        contratoEntregue: Boolean(fd.get("contratoEntregue")),
        contratoAssinado: Boolean(fd.get("contratoAssinado")),
        apaRealizada: Boolean(fd.get("apaRealizada")),
        comorbidades: fd.get("comorbidades")?.toString()?.trim() || "",
        observacoes: (
          fd.get("observacoes")?.toString() ||
          observacoes ||
          ""
        ).trim(),
        // Usar os valores dos estados para garantir persistência
        dataUltimaMenstruacao: dumVal,
        dataUltrassom: usDateVal,
        igUltrassom: igUsVal,
      };

      let payload = common;

      const obst2 = obstetra2Id?.toString()?.trim();
      if (!obst2) {
        toast.error("Obstetra 2 é obrigatória.");
        return;
      }
      const obst3 = obstetra3Id?.toString()?.trim();
      const equipeIdsBase = [obst2, obst3].filter((v) => !!v && v !== "");
      const principalIdForTeam = (
        principalId ||
        initialData?.obstetraPrincipalId ||
        initialData?.obstetraPrincipal?.id ||
        ""
      )
        .toString()
        .trim();
      const equipeIds = Array.from(
        new Set([
          ...(principalIdForTeam ? [principalIdForTeam] : []),
          ...equipeIdsBase,
        ])
      );

      if (status === "PARTO_FINALIZADO") {
        const viaPartoVal = fd.get("viaParto")?.toString()?.trim() || "";
        const partoVal = getDateString(fd.get("parto"));
        const hospitalVal = fd.get("hospital")?.toString()?.trim() || "";
        const dppVal = getDateString(fd.get("dpp"));
        const consultaVal = getDateString(fd.get("consulta"));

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
        // DPP agora é opcional. Se não houver DUM/Ultrassom para calculá-la,
        // o campo poderá permanecer vazio sem bloquear o envio.

        payload = {
          ...common,
          inducao: fd.get("inducao")?.toString()?.trim() || undefined,
          viaParto: viaPartoVal,
          cesarianaCausa: fd.get("cesarianaCausa")?.toString()?.trim() || null,
          parto: partoVal,
          hospital: hospitalVal,
          obstetrasIds: equipeIds,
          dpp: dppVal,
          ultimaConsulta: consultaVal,
          anestesista: fd.get("anestesista")?.toString()?.trim() || undefined,
          analgesia: fd.get("analgesia")?.toString()?.trim() || undefined,
          pediatra: fd.get("pediatra")?.toString()?.trim() || undefined,
          doula: fd.get("doula")?.toString()?.trim() || undefined,
        };
      } else {
        payload = {
          ...common,
          obstetrasIds: equipeIds,
        };
      }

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
        console.log("[DEBUG] Antes de updatePatient:", {
          pacienteId: initialData?.id,
          payloadKeys: Object.keys(payload),
          obstetrasIds: payload.obstetrasIds,
          obstetraPrincipalId: payload.obstetraPrincipalId,
          hasAllRequiredFields: {
            nome: !!payload.nome,
            idade: !!payload.idade,
            status: !!payload.status,
            obstetraPrincipalId: !!payload.obstetraPrincipalId,
            obstetrasIds:
              Array.isArray(payload.obstetrasIds) &&
              payload.obstetrasIds.length > 0,
          },
        });

        if (process.env.NODE_ENV !== "production") {
          console.debug("[Option] PUT payload", {
            id: initialData?.id,
            payload,
            principalId,
            obstetraPrincipalId: payload.obstetraPrincipalId,
          });
        }
        // Escopo da requisição deve ser a dona atual do paciente
        let ownerMedicaId =
          initialData?.obstetraPrincipalId ||
          initialData?.obstetraPrincipal?.id ||
          undefined;
        if (process.env.NODE_ENV !== "production") {
          console.debug("[Option] PUT ownerMedicaId (pre)", {
            initialObstetraPrincipalId: initialData?.obstetraPrincipalId,
            initialObstetraPrincipalObjId: initialData?.obstetraPrincipal?.id,
            ownerMedicaId,
            principalIdState: principalId,
          });
        }
        // Se não conseguimos a dona atual pelo initialData, faz um GET para garantir o escopo correto
        if (!ownerMedicaId && initialData?.id) {
          try {
            const latest = await getPatientByIdService(initialData.id);
            ownerMedicaId =
              latest?.obstetraPrincipalId || latest?.obstetraPrincipal?.id;
            if (process.env.NODE_ENV !== "production") {
              console.debug("[Option] Fallback ownerMedicaId via GET", {
                fetchedOwnerMedicaId: ownerMedicaId,
                latestKeys: Object.keys(latest || {}),
              });
            }
          } catch (fetchErr) {
            console.warn(
              "[Option] Falha ao obter paciente para ownerMedicaId",
              fetchErr
            );
          }
        }
        await updatePatient(initialData.id, payload, ownerMedicaId);
        toast.success("Paciente atualizado com sucesso.");
      } else {
        if (process.env.NODE_ENV !== "production") {
          console.debug("[Option] POST payload", {
            payload,
            principalId,
            obstetraPrincipalId: payload.obstetraPrincipalId,
          });
        }
        await createPatient(payload);
        toast.success("Paciente criado com sucesso.");
      }
      router.push("/patients");
    } catch (err) {
      console.error(err);
      if (process.env.NODE_ENV !== "production") {
        console.debug("[Option] erro update/create", {
          status: err?.response?.status,
          data: err?.response?.data,
          message:
            err?.response?.data?.message ||
            err?.response?.data?.error ||
            (typeof err?.response?.data === "string"
              ? err.response.data
              : undefined),
        });
      }
      const backendMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (typeof err?.response?.data === "string" ? err.response.data : null);
      toast.error(
        backendMsg ||
          "Falha ao criar paciente. Verifique os dados e tente novamente."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <form
      key={initialData?.id || "new-patient"}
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
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetraPrincipalId">Obstetra Principal</Label>
              <Select
                value={principalId}
                onValueChange={(v) => setPrincipalId(v)}
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetraPrincipalId" className="w-full">
                  <SelectValue
                    placeholder={
                      initialPrincipalLabel || "Selecione a obstetra"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {currentPrincipal &&
                      !allDoctors.some(
                        (d) => String(d?.id) === String(currentPrincipal?.id)
                      ) && (
                        <SelectItem
                          key={`current-${currentPrincipal.id}`}
                          value={String(currentPrincipal.id)}
                        >
                          {formatDoctorLabel(currentPrincipal) ||
                            String(currentPrincipal.id)}
                        </SelectItem>
                      )}
                    {allDoctors.map((doc) => (
                      <SelectItem
                        key={`doc-${doc?.id}`}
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
                readOnly
              />
              <div className="text-xs text-[#64748b]">
                DPP é calculada automaticamente e não é editável.
              </div>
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
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 border border-[#e5e7eb] rounded-md p-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltimaMenstruacao">
                  DUM (Data da Última Menstruação)
                </Label>
                <Input
                  id="dataUltimaMenstruacao"
                  name="dataUltimaMenstruacao"
                  type="date"
                  value={dumDate}
                  onChange={(e) => setDumDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltrassom">Data do Ultrassom</Label>
                <Input
                  id="dataUltrassom"
                  name="dataUltrassom"
                  type="date"
                  value={usDate}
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
                  value={igUsInput}
                  onChange={(e) => setIgUsInput(e.target.value)}
                  disabled={!usDate}
                />
              </div>
              <div className="col-span-1 md:col-span-3 text-xs text-[#2f4a64]">
                {(() => {
                  const preview = computeIG();
                  return preview ? `Prévia IG atual: ${preview}` : "";
                })()}
              </div>
              <div className="col-span-1 md:col-span-3 text-xs text-[#64748b]">
                Preencha DUM ou Ultrassom. Se ambos informados, DUM tem
                prioridade. A IG é calculada automaticamente pelo sistema e não
                precisa ser enviada. O campo IG no Ultrassom refere-se à IG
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
                value={observacoes}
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
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetraPrincipalId">Obstetra Principal</Label>
              <Select
                value={principalId}
                onValueChange={(v) => setPrincipalId(v)}
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetraPrincipalId" className="w-full">
                  <SelectValue
                    placeholder={
                      initialPrincipalLabel || "Selecione a obstetra"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {currentPrincipal &&
                      !allDoctors.some(
                        (d) => String(d?.id) === String(currentPrincipal?.id)
                      ) && (
                        <SelectItem
                          key={`current-${currentPrincipal.id}`}
                          value={String(currentPrincipal.id)}
                        >
                          {formatDoctorLabel(currentPrincipal) ||
                            String(currentPrincipal.id)}
                        </SelectItem>
                      )}
                    {allDoctors.map((doc) => (
                      <SelectItem
                        key={`doc-${doc?.id}`}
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
                readOnly
              />
              <div className="text-xs text-[#64748b]">
                DPP é calculada automaticamente e não é editável.
              </div>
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
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4 border border-[#e5e7eb] rounded-md p-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltimaMenstruacao">
                  DUM (Data da Última Menstruação)
                </Label>
                <Input
                  id="dataUltimaMenstruacao"
                  name="dataUltimaMenstruacao"
                  type="date"
                  value={dumDate}
                  onChange={(e) => setDumDate(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="dataUltrassom">Data do Ultrassom</Label>
                <Input
                  id="dataUltrassom"
                  name="dataUltrassom"
                  type="date"
                  value={usDate}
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
                  value={igUsInput}
                  onChange={(e) => setIgUsInput(e.target.value)}
                  disabled={!usDate}
                />
              </div>
              <div className="col-span-1 md:col-span-3 text-xs text-[#2f4a64]">
                {(() => {
                  const preview = computeIG();
                  return preview ? `Prévia IG atual: ${preview}` : "";
                })()}
              </div>
              <div className="col-span-1 md:col-span-3 text-xs text-[#64748b]">
                Em parto finalizado, a IG pode não ser tão relevante, mas será
                calculada automaticamente se os dados forem informados. IG no
                Ultrassom refere-se à IG no laudo do exame e só deve ser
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
              <Label htmlFor="consulta">Data da última consulta</Label>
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
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <div className="flex justify-center items-center">
              <div
                className="h-5 w-5 animate-spin rounded-full border-4 border-solid"
                style={{ borderColor: "#FFF", borderTopColor: "transparent" }}
                aria-label="Carregando"
                role="status"
              />
            </div>
          ) : null}
          {mode === "edit" ? "Salvar alterações" : "Inserir"}
        </button>
      </div>
      <ToastContainer position="top-right" />
    </form>
  );
}
