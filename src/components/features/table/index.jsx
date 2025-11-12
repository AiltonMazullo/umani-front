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

export default function TableComponent() {
  return (
    <section className="mt-2 px-6">
      <div className="rounded-2xl border border-[#e5e7eb] bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between p-4">
          <h3 className=" font-bold">Pacientes Recentes</h3>
          <Button
            variant="outline"
            className="rounded-full px-3 py-1 text-(--secundary) border-[#e5e7eb] cursor-pointer"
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
              {[
                {
                  nome: "Maria Silva",
                  idade: 28,
                  paridade: "G2P1",
                  status: "Ativa",
                  consulta: "15/04/2025",
                },
                {
                  nome: "Ana Costa",
                  idade: 32,
                  paridade: "G1P0",
                  status: "Ativa",
                  consulta: "10/04/2025",
                },
                {
                  nome: "Júlia Santos",
                  idade: 25,
                  paridade: "G3P2",
                  status: "Parto realizado",
                  consulta: "05/04/2025",
                },
                {
                  nome: "Beatriz Oliveira",
                  idade: 30,
                  paridade: "G1P0",
                  status: "Ativa",
                  consulta: "20/04/2025",
                },
                {
                  nome: "Carla Pereira",
                  idade: 27,
                  paridade: "G2P1",
                  status: "Ativa",
                  consulta: "18/04/2025",
                },
              ].map((params, i) => (
                <TableRow key={i}>
                  <TableCell className="text-(--secundary)">
                    {params.nome}
                  </TableCell>
                  <TableCell>{params.idade}</TableCell>
                  <TableCell>{params.paridade}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs border ${
                        params.status === "Ativa"
                          ? "bg-[#cfe1d6] text-(--secundary)"
                          : "bg-[#e4d2c7] text-(--secundary)"
                      }`}
                    >
                      {params.status}
                    </span>
                  </TableCell>
                  <TableCell>{params.consulta}</TableCell>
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
