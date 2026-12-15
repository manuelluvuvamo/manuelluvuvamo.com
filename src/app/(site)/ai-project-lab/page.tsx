import AiProjectLabClient from "@/components/site/AiProjectLabClient";
import PageHeader from "@/components/site/PageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Project Lab",
  description:
    "Laboratório interactivo de desafios reais, prompts estruturados e criação de Mini Project Brief para trabalhar com Inteligência Artificial.",
};

export default function AiProjectLabPage() {
  return (
    <main className="shell py-16">
      <PageHeader
        eyebrow="AI Project Lab"
        title="Transforma um problema real numa ideia de software"
        intro="Escolhe um desafio curado ou propõe o teu próprio problema, gera prompts claros para explorar com IA e consolida um Mini Project Brief com espírito crítico."
      />

      <AiProjectLabClient />
    </main>
  );
}
