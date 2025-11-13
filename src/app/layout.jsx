import "./globals.css";
import { AuthProvider } from "@/context/AuthContext.jsx";
import { PatientsProvider } from "@/context/PatientsContext.jsx";

export const metadata = {
  title: "Umani",
  description: "Controle de pacientes",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br">
      <body className="font-sans bg-background text-foreground">
        <AuthProvider>
          <PatientsProvider>{children}</PatientsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
