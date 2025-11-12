import "./globals.css";

export const metadata = {
  title: "Umani",
  description: "Controle de pacientes",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br">
      <body className="font-sans bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
