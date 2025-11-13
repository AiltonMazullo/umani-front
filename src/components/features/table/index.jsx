"use client";
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { usePatientsList } from "@/hooks/usePatients";

export default function TableComponent() {
  const { data: patients, loading, error, refetch } = usePatientsList();
  return (
    <section className="mt-2 px-6">
      <div className="rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between p-4">
          <h3 className=" font-bold">Pacientes Recentes</h3>
          <Button
            variant="outline"
            className="rounded-full px-3 py-1 text-(--secundary) border-[#e5e7eb] cursor-pointer"
            onClick={() => refetch?.()}
          >
            Mês Atual
          </Button>
        </div>
        <div className="relative max-h-[800px] overflow-y-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-white z-10">
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Idade</TableHead>
                <TableHead>Paridade</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Última Consulta</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={5}>Carregando...</TableCell>
                </TableRow>
              )}
              {error && !loading && (
                <TableRow>
                  <TableCell colSpan={5} className="text-red-600">
                    Erro ao carregar pacientes
                  </TableCell>
                </TableRow>
              )}
              {!loading && !error && Array.isArray(patients) && patients.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>Nenhum paciente encontrado</TableCell>
                </TableRow>
              )}
              {!loading && !error && Array.isArray(patients) && patients.map((p, i) => (
                <TableRow key={p?.id ?? i}>
                  <TableCell className="text-(--secundary)">{p?.nome ?? "-"}</TableCell>
                  <TableCell>{p?.idade ?? "-"}</TableCell>
                  <TableCell>{p?.paridade ?? "-"}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs border ${
                        p?.status === "ATIVO" ? "bg-[#cfe1d6] text-(--secundary)" : "bg-[#e4d2c7] text-(--secundary)"
                      }`}
                    >
                      {p?.status ?? "-"}
                    </span>
                  </TableCell>
                  <TableCell>{p?.ultimaConsulta ?? "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter />
          </Table>
        </div>
      </div>
    </section>
  );
}
