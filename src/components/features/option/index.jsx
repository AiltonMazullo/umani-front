"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function Option() {
  const [status, setStatus] = useState("");

  return (
    <div className="w-full mx-auto rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)] p-4">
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
              <Input id="nome" name="nome" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="idade">Idade</Label>
              <Input
                id="idade"
                name="idade"
                type="number"
                min={0}
                placeholder=""
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="paridade">Paridade</Label>
              <Input id="paridade" name="paridade" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetraPrincipalId">
                Obstetra Principal (UUID)
              </Label>
              <Input
                id="obstetraPrincipalId"
                name="obstetraPrincipalId"
                placeholder=""
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dpp">DPP</Label>
              <Input id="dpp" name="dpp" type="date" placeholder="" />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoEntregue"
                name="contratoEntregue"
                className="cursor-pointer"
              />
              <Label htmlFor="contratoEntregue">Contrato Entregue</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoAssinado"
                name="contratoAssinado"
                className="cursor-pointer"
              />
              <Label htmlFor="contratoAssinado">Contrato Assinado</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="apaRealizada"
                name="apaRealizada"
                className="cursor-pointer"
              />
              <Label htmlFor="apaRealizada">APA Realizada</Label>
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="comorbidades">Comorbidades</Label>
              <Input id="comorbidades" name="comorbidades" placeholder="" />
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
              <Input id="nome" name="nome" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="idade">Idade</Label>
              <Input
                id="idade"
                name="idade"
                type="number"
                min={0}
                placeholder=""
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="paridade">Paridade</Label>
              <Input id="paridade" name="paridade" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetraPrincipalId">
                Obstetra Principal (UUID)
              </Label>
              <Input
                id="obstetraPrincipalId"
                name="obstetraPrincipalId"
                placeholder=""
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dpp">DPP</Label>
              <Input id="dpp" name="dpp" type="date" placeholder="" />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoEntregue"
                name="contratoEntregue"
                className="cursor-pointer"
              />
              <Label htmlFor="contratoEntregue">Contrato Entregue</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="contratoAssinado"
                name="contratoAssinado"
                className="cursor-pointer"
              />
              <Label htmlFor="contratoAssinado">Contrato Assinado</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="apaRealizada"
                name="apaRealizada"
                className="cursor-pointer"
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
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="inducao">Indução</Label>
              <Input id="inducao" name="inducao" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="viaParto">Via de Parto</Label>
              <Input id="viaParto" name="viaParto" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cesarianaCausa">Causa da Cesariana</Label>
              <Input id="cesarianaCausa" name="cesarianaCausa" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="parto">Data do Parto</Label>
              <Input id="parto" name="parto" type="date" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="hospital">Hospital</Label>
              <Input id="hospital" name="hospital" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="obstetrasIds">
                Obstetras (UUIDs separados por vírgula)
              </Label>
              <Input id="obstetrasIds" name="obstetrasIds" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="anestesista">Anestesista</Label>
              <Input id="anestesista" name="anestesista" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="analgesia">Analgesia</Label>
              <Input id="analgesia" name="analgesia" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="pediatra">Pediatra</Label>
              <Input id="pediatra" name="pediatra" placeholder="" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="doula">Doula</Label>
              <Input id="doula" name="doula" placeholder="" />
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="comorbidades">Comorbidades</Label>
              <Input id="comorbidades" name="comorbidades" placeholder="" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
