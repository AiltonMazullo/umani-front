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
    initialData?.obstetraPrincipalId || ""
  );
  const router = useRouter();
  const { createPatient, updatePatient } = usePatientsContext();
  const { data: myProfile } = useMyProfile();
  const { data: doctors, loading: doctorsLoading } = useDoctorsList();

  // Define a obstetra principal padrão como a médica logada
  useEffect(() => {
    // Atualiza status/principal ao carregar initialData
    if (initialData?.status && !status)
      setStatus(normalizeStatus(initialData.status));
    if (initialData?.obstetraPrincipalId && !principalId) {
      setPrincipalId(initialData.obstetraPrincipalId);
    } else if (myProfile?.id && !principalId) {
      setPrincipalId(myProfile.id);
    }
  }, [initialData, myProfile?.id]);

  const getDateString = (v) => {
    if (!v) return undefined;
    // Inputs type="date" já fornecem YYYY-MM-DD; garantimos trimming
    const s = String(v).trim();
    // Opcionalmente validar padrão simples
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
    const parts = [];
    if (doc?.nome) parts.push(String(doc.nome));
    if (doc?.username) parts.push(String(doc.username));
    const joined = parts.join(", ");
    return joined || String(doc?.id || "");
  };

  // Lista de médicas única (sem duplicadas) e sem repetir a médica logada
  const uniqueDoctors = useMemo(() => {
    const list = Array.isArray(doctors) ? doctors : [];
    const seen = new Set();
    const result = [];
    for (const d of list) {
      const id = d?.id;
      if (!id) continue;
      if (seen.has(id)) continue;
      seen.add(id);
      if (myProfile?.id && id === myProfile.id) continue; // evita duplicar com a opção "Você"
      result.push(d);
    }
    return result;
  }, [doctors, myProfile?.id]);

  // Backend espera comorbidades como STRING (ver rotas_e_json.txt),
  // e em PARTO_FINALIZADO alguns campos aceitam lista (obstetrasIds)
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

      const common = {
        status,
        nome: fd.get("nome")?.toString().trim() || "",
        idade: fd.get("idade")?.toString().trim() || "",
        paridade: fd.get("paridade")?.toString().trim() || "",
        obstetraPrincipalId: principalId || myProfile?.id || "",
        dpp: getDateString(fd.get("dpp")),
        contratoEntregue: Boolean(fd.get("contratoEntregue")),
        contratoAssinado: Boolean(fd.get("contratoAssinado")),
        apaRealizada: Boolean(fd.get("apaRealizada")),
        // contrato define comorbidades como STRING
        comorbidades: fd.get("comorbidades")?.toString().trim() || "",
      };

      let payload = common;

      if (status === "PARTO_FINALIZADO") {
        const igValRaw = fd.get("ig");
        const igVal = igValRaw ? parseFloat(igValRaw.toString()) : NaN;
        const viaPartoVal = fd.get("viaParto")?.toString().trim() || "";
        const partoVal = getDateString(fd.get("parto"));
        const hospitalVal = fd.get("hospital")?.toString().trim() || "";
        const dppVal = getDateString(fd.get("dpp"));

        // Regras mínimas para PARTO_FINALIZADO (prováveis obrigatórios)
        if (Number.isNaN(igVal)) {
          toast.error("IG é obrigatória e deve ser numérica (ex: 39.5)");
          return;
        }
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

        const obstetras = toCsvArray(fd.get("obstetrasIds"));

        payload = {
          ...common,
          ig: igVal,
          inducao: fd.get("inducao")?.toString().trim() || undefined,
          viaParto: viaPartoVal,
          cesarianaCausa: fd.get("cesarianaCausa")?.toString().trim() || null,
          parto: partoVal,
          hospital: hospitalVal,
          // incluir obstetrasIds (se vazio, default para a médica logada)
          obstetrasIds:
            obstetras.length > 0
              ? obstetras
              : myProfile?.id
              ? [myProfile.id]
              : [],
          // garantir DPP presente
          dpp: dppVal,
          anestesista: fd.get("anestesista")?.toString().trim() || undefined,
          analgesia: fd.get("analgesia")?.toString().trim() || undefined,
          pediatra: fd.get("pediatra")?.toString().trim() || undefined,
          doula: fd.get("doula")?.toString().trim() || undefined,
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
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetraPrincipalId" className="w-full">
                  <SelectValue placeholder="Selecione a obstetra" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {myProfile?.id && (
                      <SelectItem
                        key={`self-${myProfile.id}`}
                        value={myProfile.id}
                      >
                        {formatDoctorLabel(myProfile) || "Você"}
                      </SelectItem>
                    )}
                    {uniqueDoctors.map((doc) => (
                      <SelectItem key={`doc-${doc?.id}`} value={doc?.id}>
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
            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="comorbidades">Comorbidades</Label>
              <Input
                id="comorbidades"
                name="comorbidades"
                placeholder=""
                defaultValue={initialData?.comorbidades ?? ""}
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
                disabled={doctorsLoading}
              >
                <SelectTrigger id="obstetraPrincipalId" className="w-full">
                  <SelectValue placeholder="Selecione a obstetra" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Obstetras</SelectLabel>
                    {/* Option "Você" como fallback */}
                    {myProfile?.id && (
                      <SelectItem
                        key={`self-${myProfile.id}`}
                        value={myProfile.id}
                      >
                        {formatDoctorLabel(myProfile) || "Você"}
                      </SelectItem>
                    )}
                    {uniqueDoctors.map((doc) => (
                      <SelectItem key={`doc-${doc?.id}`} value={doc?.id}>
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
            <div className="flex flex-col gap-2">
              <Label htmlFor="ig">IG</Label>
              <Input
                id="ig"
                name="ig"
                type="number"
                step="0.1"
                placeholder=""
                defaultValue={initialData?.ig ?? ""}
              />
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
