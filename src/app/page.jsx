"use client";
import "./globals.css";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { Heart, EyeClosed, Eye } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import ProtectedRoute from "@/components/protectedRoute";
import { useAuth } from "@/hooks/useAuth";

export default function Login() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();

  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isShow, setIsShow] = useState(false);

  const errorMessage = () =>
    toast.error("Por favor, preencha todos os campos.");

  // Se o usuário já estiver logado, manda direto pro dashboard
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usuario || !senha) return errorMessage();

    setIsLoading(true);

    try {
      await login(usuario, senha);
      router.push("/dashboard");
    } catch (err) {
      toast.error("Credenciais inválidas ou erro no login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
      <div className="min-h-[100vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200 p-6 shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow">
            <Heart size={24} />
          </div>
          <h1 className="text-3xl font-semibold text-center">
            <span className="font-bold">Umani</span>
          </h1>
          <p className="mt-1 text-sm text-(--secundary) text-center">
            Gestão inteligentes de Pacientes Obstétricos
          </p>
          <form className="mt-6 space-y-3" onSubmit={handleSubmit}>
            <Label htmlFor="terms">Usuário</Label>
            <Input
              label="Usuário"
              name="usuario"
              type="text"
              placeholder="Digite seu usuário"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />

            <Label htmlFor="terms">Senha</Label>
            <div className="relative">
              <Input
                label="Senha"
                name="senha"
                type={isShow ? "text" : "password"}
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setIsShow((prev) => !prev)}
                aria-label={isShow ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-(--secundary) hover:text-(--primary)"
              >
                {isShow ? <EyeClosed size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white font-medium rounded-lg py-2 cursor-pointer hover:bg-primary/90 disabled:opacity-80 disabled:cursor-not-allowed"
            >
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>
            <ToastContainer />
            {isLoading ? (
              <div className="mt-4 flex justify-center items-center">
                <div
                  className="h-10 w-10 animate-spin rounded-full border-4 border-solid"
                  style={{
                    borderColor: "var(--primary)",
                    borderTopColor: "transparent",
                  }}
                  aria-label="Carregando"
                  role="status"
                />
              </div>
            ) : null}
          </form>
        </div>
      </div>
  );
}
