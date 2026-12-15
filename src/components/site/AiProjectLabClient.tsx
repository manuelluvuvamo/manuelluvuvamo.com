"use client";

import {
  CRITICAL_PROMPT_PRESETS,
  CURATED_CHALLENGES,
  PROBLEM_CATEGORIES,
} from "@/data/ai-project-lab";
import {
  EMPTY_MINI_BRIEF,
  buildCustomProblem,
  filterChallengesByCategory,
  formatMiniProjectBrief,
  generateCriticalPrompt,
  generateInitialPrompt,
  getCategoryLabel,
  hasMiniBriefContent,
  pickRandomChallenge,
  sanitizeMiniProjectBrief,
  toLabProblem,
  type CategoryFilter,
  type CriticalFocusId,
  type LabProblem,
  type MiniProjectBrief,
  type ProblemCategoryId,
} from "@/lib/ai-project-lab";
import { cn } from "@/lib/utils";
import {
  Check,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  Shuffle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

const STORAGE_KEY = "manuelluvuvamo_ai_project_lab_brief_v1";

const FIELD_CLASS =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm transition-colors placeholder:text-subtle focus:border-accent";

type ProblemMode = "curated" | "custom";

async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Continua para o fallback por textarea.
    }
  }

  if (typeof document === "undefined") {
    return false;
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, area.value.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function AiProjectLabClient() {
  const [mode, setMode] = useState<ProblemMode>("curated");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("todas");
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    CURATED_CHALLENGES[0]?.id ?? ""
  );

  // Estado do problema proposto pelo utilizador.
  const [customTitle, setCustomTitle] = useState("");
  const [customCategory, setCustomCategory] = useState<ProblemCategoryId | "personalizado">(
    "personalizado"
  );
  const [customAudience, setCustomAudience] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);
  const [customProblem, setCustomProblem] = useState<LabProblem | null>(null);
  const [customDirty, setCustomDirty] = useState(false);

  // Estado dos prompts e pré-visualização mobile.
  const [criticalFocus, setCriticalFocus] = useState<CriticalFocusId>("pressupostos");
  const [initialExpanded, setInitialExpanded] = useState(false);
  const [criticalExpanded, setCriticalExpanded] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<"initial" | "critical" | "brief" | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Estado do Mini Project Brief com persistência local pós-hidratação.
  const [brief, setBrief] = useState<MiniProjectBrief>(EMPTY_MINI_BRIEF);
  const [storageReady, setStorageReady] = useState(false);
  const [confirmOverwriteBrief, setConfirmOverwriteBrief] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        setBrief(sanitizeMiniProjectBrief(parsed));
      }
    } catch {
      // Ignora falhas de leitura ou JSON corrompido em localStorage.
    } finally {
      setStorageReady(true);
    }

    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      if (hasMiniBriefContent(brief)) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(brief));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignora limitações de quota ou navegação privada restrita.
    }
  }, [brief, storageReady]);

  const filteredChallenges = useMemo(
    () => filterChallengesByCategory(categoryFilter),
    [categoryFilter]
  );

  const selectedChallengeIndex = useMemo(() => {
    const idx = filteredChallenges.findIndex((item) => item.id === selectedChallengeId);
    return idx >= 0 ? idx : 0;
  }, [filteredChallenges, selectedChallengeId]);

  const selectedChallenge =
    filteredChallenges[selectedChallengeIndex] ?? CURATED_CHALLENGES[0];

  const isCustomAwaitingConfirmation = mode === "custom" && customProblem === null;

  const activeProblem: LabProblem | null = useMemo(() => {
    if (mode === "custom") {
      return customProblem;
    }
    return selectedChallenge ? toLabProblem(selectedChallenge) : null;
  }, [mode, customProblem, selectedChallenge]);

  const initialPrompt = useMemo(
    () => (activeProblem ? generateInitialPrompt(activeProblem) : null),
    [activeProblem]
  );

  const criticalPrompt = useMemo(
    () => (activeProblem ? generateCriticalPrompt(activeProblem, criticalFocus) : null),
    [activeProblem, criticalFocus]
  );

  const briefHasContent = useMemo(() => hasMiniBriefContent(brief), [brief]);
  const formattedBrief = useMemo(() => formatMiniProjectBrief(brief), [brief]);

  function handleSelectCategory(nextCategory: CategoryFilter) {
    setMode("curated");
    setCategoryFilter(nextCategory);
    setConfirmOverwriteBrief(false);
    const list = filterChallengesByCategory(nextCategory);
    if (list.length > 0 && !list.some((item) => item.id === selectedChallengeId)) {
      setSelectedChallengeId(list[0].id);
    }
  }

  function handleSurpriseMe() {
    setMode("curated");
    setConfirmOverwriteBrief(false);
    const picked = pickRandomChallenge({
      category: categoryFilter,
      previousId: selectedChallenge?.id ?? null,
    });
    if (picked) {
      setSelectedChallengeId(picked.id);
      toast.success("Novo desafio seleccionado.");
    }
  }

  function handleNextChallenge() {
    if (filteredChallenges.length <= 1) return;
    setMode("curated");
    setConfirmOverwriteBrief(false);
    const nextIdx = (selectedChallengeIndex + 1) % filteredChallenges.length;
    setSelectedChallengeId(filteredChallenges[nextIdx].id);
  }

  function handleApplyCustomProblem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = buildCustomProblem({
      title: customTitle,
      description: customDescription,
      category: customCategory,
      affectedAudience: customAudience,
    });

    if (!result.ok) {
      setCustomError(result.error);
      return;
    }

    setCustomError(null);
    setCustomProblem(result.problem);
    setCustomDirty(false);
    setConfirmOverwriteBrief(false);
    setMode("custom");
    toast.success("Problema próprio pronto para gerar prompts.");
  }

  async function handleCopy(text: string, target: "initial" | "critical" | "brief", label: string) {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedTarget(target);
      toast.success(`${label} copiado.`);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedTarget((current) => (current === target ? null : current));
      }, 2200);
    } else {
      toast.error("Não foi possível copiar automaticamente. Selecciona o texto manualmente.");
    }
  }

  function applyProblemToBrief(problem: LabProblem) {
    setBrief((prev) => ({
      ...prev,
      problemTitle: problem.title,
      problemStatement: problem.description,
      affectedAudience: problem.affectedAudience ?? prev.affectedAudience,
    }));
    setConfirmOverwriteBrief(false);
    toast.success("Problema carregado no Mini Project Brief.");
  }

  function handlePrefillBriefFromProblem() {
    if (!activeProblem) return;
    const hasExistingProblemText =
      brief.problemTitle.trim().length > 0 || brief.problemStatement.trim().length > 0;
    const isDifferent =
      brief.problemTitle.trim() !== activeProblem.title ||
      brief.problemStatement.trim() !== activeProblem.description;

    if (hasExistingProblemText && isDifferent && !confirmOverwriteBrief) {
      setConfirmOverwriteBrief(true);
      return;
    }

    applyProblemToBrief(activeProblem);
  }

  function handleDownloadBrief() {
    if (!briefHasContent) {
      toast.error("Preenche pelo menos um campo antes de descarregar.");
      return;
    }

    try {
      const blob = new Blob([formattedBrief], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "mini-project-brief.md";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Mini Project Brief descarregado.");
    } catch {
      toast.error("Não foi possível descarregar o ficheiro neste dispositivo.");
    }
  }

  function handleResetBrief() {
    setBrief(EMPTY_MINI_BRIEF);
    setConfirmOverwriteBrief(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora erros de storage.
    }
    toast.success("Rascunho limpo.");
  }

  return (
    <div className="space-y-10 pt-6 pb-10">
      {/* Aviso de acesso aberto e privacidade */}
      <aside className="rounded-lg border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
        <div className="flex items-start gap-3">
          <ShieldAlert size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <div className="space-y-1">
            <p className="font-medium text-foreground">
              Sem conta obrigatória nem API paga
            </p>
            <p className="text-xs leading-relaxed sm:text-sm">
              Funciona directamente no teu navegador. Copia os prompts para o ChatGPT ou Claude e{" "}
              <strong className="font-medium text-foreground">
                não partilhes dados pessoais reais, palavras-passe nem informação confidencial
              </strong>
              .
            </p>
          </div>
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* PASSO 1 — ESCOLHER OU PROPOR UM PROBLEMA                             */}
      {/* ==================================================================== */}
      <section className="space-y-5 border-t border-border pt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow">Passo 1 de 3</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
              Escolhe ou propõe um problema
            </h2>
          </div>

          <div
            className="inline-flex w-full rounded-lg border border-border bg-card p-1 text-xs font-medium sm:w-auto"
            role="tablist"
            aria-label="Origem do problema"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "curated"}
              onClick={() => setMode("curated")}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 transition-colors sm:flex-initial",
                mode === "curated"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Desafios curados
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "custom"}
              onClick={() => setMode("custom")}
              className={cn(
                "flex-1 rounded-md px-3 py-1.5 transition-colors sm:flex-initial",
                mode === "custom"
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              O meu problema
            </button>
          </div>
        </div>

        {mode === "curated" ? (
          <div className="space-y-4">
            {/* Acção principal visível logo no topo em 375px */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 sm:flex-initial"
              >
                <Shuffle size={15} aria-hidden />
                Surpreende-me
              </button>

              {filteredChallenges.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextChallenge}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:text-sm"
                >
                  Próximo ({selectedChallengeIndex + 1}/{filteredChallenges.length})
                  <ChevronRight size={14} aria-hidden />
                </button>
              )}
            </div>

            {/* Filtro por categoria */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Categorias">
              <button
                type="button"
                onClick={() => handleSelectCategory("todas")}
                className={cn(
                  "min-h-[34px] rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  categoryFilter === "todas"
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                )}
              >
                Todas ({CURATED_CHALLENGES.length})
              </button>
              {PROBLEM_CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category.id)}
                  className={cn(
                    "min-h-[34px] rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    categoryFilter === category.id
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  )}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleApplyCustomProblem}
            className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="custom-title" className="mb-1.5 block text-sm font-medium">
                  Título curto <span className="font-normal text-subtle">(opcional)</span>
                </label>
                <input
                  id="custom-title"
                  value={customTitle}
                  onChange={(e) => {
                    setCustomTitle(e.target.value);
                    if (customProblem) setCustomDirty(true);
                  }}
                  maxLength={90}
                  placeholder="Ex.: Atrasos na secretaria académica"
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label htmlFor="custom-category" className="mb-1.5 block text-sm font-medium">
                  Categoria
                </label>
                <select
                  id="custom-category"
                  value={customCategory}
                  onChange={(e) => {
                    setCustomCategory(e.target.value as ProblemCategoryId | "personalizado");
                    if (customProblem) setCustomDirty(true);
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="personalizado">Problema próprio</option>
                  {PROBLEM_CATEGORIES.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="custom-audience" className="mb-1.5 block text-sm font-medium">
                Público afectado <span className="font-normal text-subtle">(opcional)</span>
              </label>
              <input
                id="custom-audience"
                value={customAudience}
                onChange={(e) => {
                  setCustomAudience(e.target.value);
                  if (customProblem) setCustomDirty(true);
                }}
                maxLength={160}
                placeholder="Ex.: Estudantes do turno nocturno"
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label htmlFor="custom-description" className="mb-1.5 block text-sm font-medium">
                Descrição do problema real
              </label>
              <textarea
                id="custom-description"
                rows={3}
                value={customDescription}
                onChange={(e) => {
                  setCustomDescription(e.target.value);
                  if (customError) setCustomError(null);
                  if (customProblem) setCustomDirty(true);
                }}
                maxLength={800}
                placeholder="Explica o que falha no dia-a-dia sem impor já uma aplicação."
                className={FIELD_CLASS}
              />
              {customError && (
                <p role="alert" className="mt-1.5 text-xs text-destructive">
                  {customError}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-subtle">
                {customDirty
                  ? "Tens alterações por aplicar nos prompts."
                  : "Mínimo de 12 caracteres, sem dados pessoais."}
              </p>
              <button
                type="submit"
                className="min-h-[38px] rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:text-sm"
              >
                {customProblem ? "Actualizar problema" : "Usar este problema"}
              </button>
            </div>
          </form>
        )}

        {/* Cartão do problema activo (ou estado pendente no modo próprio) */}
        {isCustomAwaitingConfirmation ? (
          <div className="rounded-lg border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
            Preenche a descrição acima e clica em{" "}
            <strong className="font-medium text-foreground">«Usar este problema»</strong> para
            preparar os teus prompts personalizados no Passo 2.
          </div>
        ) : (
          activeProblem && (
            <article className="rounded-lg border border-border bg-card p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-foreground">
                  {getCategoryLabel(activeProblem.category)}
                </span>
                {activeProblem.complexity && (
                  <span className="rounded-full border border-border px-2.5 py-0.5 text-muted-foreground">
                    {activeProblem.complexity}
                  </span>
                )}
                <span className="font-mono text-[11px] text-subtle">
                  {activeProblem.source === "curated" ? "Curado" : "Próprio"}
                </span>
              </div>

              <h3 className="mt-3 text-lg font-semibold tracking-tight sm:text-xl">
                {activeProblem.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {activeProblem.description}
              </p>

              {activeProblem.affectedAudience && (
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  <strong className="font-medium text-foreground">Público afectado:</strong>{" "}
                  {activeProblem.affectedAudience}
                </p>
              )}

              {activeProblem.tags && activeProblem.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeProblem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[11px] text-subtle"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {activeProblem.guidingQuestions && activeProblem.guidingQuestions.length > 0 && (
                <div className="mt-4 border-t border-border pt-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-subtle">
                    <Lightbulb size={13} className="text-accent" aria-hidden />
                    Perguntas para pensar antes do prompt
                  </p>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {activeProblem.guidingQuestions.map((question) => (
                      <li key={question} className="flex gap-2">
                        <span className="text-accent" aria-hidden>
                          ·
                        </span>
                        <span>{question}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          )
        )}
      </section>

      {/* ==================================================================== */}
      {/* PASSO 2 — PROMPTS PARA EXPLORAR E QUESTIONAR COM IA                  */}
      {/* ==================================================================== */}
      <section className="space-y-5 border-t border-border pt-8">
        <div>
          <p className="eyebrow">Passo 2 de 3</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
            Copia os prompts para ChatGPT ou Claude
          </h2>
        </div>

        {!initialPrompt || !criticalPrompt ? (
          <div className="rounded-lg border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
            Confirma primeiro o teu problema no Passo 1 para gerar os prompts.
          </div>
        ) : (
          <div className="space-y-5">
            {/* Prompt inicial */}
            <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">{initialPrompt.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                    {initialPrompt.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setInitialExpanded((v) => !v)}
                  className="shrink-0 text-xs link-muted underline underline-offset-4"
                >
                  {initialExpanded ? "Recolher" : "Ver completo"}
                </button>
              </div>

              <pre
                className={cn(
                  "mt-3 whitespace-pre-wrap break-words rounded-md border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed text-foreground sm:p-4 sm:text-[13px]",
                  !initialExpanded && "max-h-52 overflow-y-auto"
                )}
              >
                {initialPrompt.text}
              </pre>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy(initialPrompt.text, "initial", "Prompt inicial")}
                  className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:flex-initial sm:text-sm"
                >
                  {copiedTarget === "initial" ? (
                    <>
                      <Check size={14} aria-hidden />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden />
                      Copiar prompt inicial
                    </>
                  )}
                </button>

                <a
                  href="https://chatgpt.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  ChatGPT
                  <ExternalLink size={12} aria-hidden />
                </a>
                <a
                  href="https://claude.ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Claude
                  <ExternalLink size={12} aria-hidden />
                </a>
              </div>
            </div>

            {/* Prompts de questionamento crítico */}
            <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">{criticalPrompt.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                    {criticalPrompt.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCriticalExpanded((v) => !v)}
                  className="shrink-0 text-xs link-muted underline underline-offset-4"
                >
                  {criticalExpanded ? "Recolher" : "Ver completo"}
                </button>
              </div>

              <div
                className="mt-3 flex flex-wrap gap-1.5"
                role="group"
                aria-label="Ângulos de questionamento crítico"
              >
                {CRITICAL_PROMPT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCriticalFocus(preset.id)}
                    className={cn(
                      "min-h-[34px] rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      criticalFocus === preset.id
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <pre
                className={cn(
                  "mt-3 whitespace-pre-wrap break-words rounded-md border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed text-foreground sm:p-4 sm:text-[13px]",
                  !criticalExpanded && "max-h-44 overflow-y-auto"
                )}
              >
                {criticalPrompt.text}
              </pre>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(criticalPrompt.text, "critical", "Prompt de questionamento crítico")
                  }
                  className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:w-auto sm:text-sm"
                >
                  {copiedTarget === "critical" ? (
                    <>
                      <Check size={14} aria-hidden />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden />
                      Copiar questionamento crítico
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* PASSO 3 — CONSTRUTOR DE MINI PROJECT BRIEF                           */}
      {/* ==================================================================== */}
      <section className="space-y-5 border-t border-border pt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Passo 3 de 3</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
              Constrói o teu Mini Project Brief
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              O rascunho é guardado localmente neste dispositivo enquanto alternas com o chat de IA.
            </p>
          </div>

          {activeProblem && (
            <div className="flex flex-wrap items-center gap-2">
              {confirmOverwriteBrief ? (
                <>
                  <span className="text-xs text-muted-foreground">Substituir problema actual?</span>
                  <button
                    type="button"
                    onClick={() => applyProblemToBrief(activeProblem)}
                    className="min-h-[34px] rounded-md bg-foreground px-3 py-1 text-xs font-medium text-background"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmOverwriteBrief(false)}
                    className="min-h-[34px] rounded-md border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handlePrefillBriefFromProblem}
                  className="inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Carregar problema do Passo 1
                </button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-6">
          <div>
            <label htmlFor="brief-title" className="mb-1.5 block text-sm font-medium">
              Título da ideia
            </label>
            <input
              id="brief-title"
              value={brief.problemTitle}
              onChange={(e) => setBrief((prev) => ({ ...prev, problemTitle: e.target.value }))}
              placeholder="Ex.: Acompanhamento simples de pedidos académicos"
              className={FIELD_CLASS}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="brief-problem" className="mb-1.5 block text-sm font-medium">
                1. Problema claro
              </label>
              <textarea
                id="brief-problem"
                rows={3}
                value={brief.problemStatement}
                onChange={(e) => setBrief((prev) => ({ ...prev, problemStatement: e.target.value }))}
                placeholder="Resume a dor principal sem impor já uma tecnologia."
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label htmlFor="brief-audience" className="mb-1.5 block text-sm font-medium">
                2. Público afectado
              </label>
              <textarea
                id="brief-audience"
                rows={3}
                value={brief.affectedAudience}
                onChange={(e) => setBrief((prev) => ({ ...prev, affectedAudience: e.target.value }))}
                placeholder="Quem vive este problema e em que condições de acesso?"
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="brief-solution" className="mb-1.5 block text-sm font-medium">
              3. Proposta inicial de solução (ou alternativa mais simples)
            </label>
            <textarea
              id="brief-solution"
              rows={3}
              value={brief.proposedSolution}
              onChange={(e) => setBrief((prev) => ({ ...prev, proposedSolution: e.target.value }))}
              placeholder="Abordagem realista e económica para uma primeira versão."
              className={FIELD_CLASS}
            />
          </div>

          <div>
            <label htmlFor="brief-features" className="mb-1.5 block text-sm font-medium">
              4. Funcionalidades prioritárias (3 a 5)
            </label>
            <textarea
              id="brief-features"
              rows={3}
              value={brief.priorityFeatures}
              onChange={(e) => setBrief((prev) => ({ ...prev, priorityFeatures: e.target.value }))}
              placeholder="- Funcionalidade 1&#10;- Funcionalidade 2&#10;- Funcionalidade 3"
              className={FIELD_CLASS}
            />
          </div>

          <div>
            <label htmlFor="brief-story" className="mb-1.5 block text-sm font-medium">
              5. História de utilizador e critérios de aceitação
            </label>
            <textarea
              id="brief-story"
              rows={3}
              value={brief.userStoryAndCriteria}
              onChange={(e) =>
                setBrief((prev) => ({ ...prev, userStoryAndCriteria: e.target.value }))
              }
              placeholder="Como [utilizador], quero [acção], para [benefício]. Critérios: ..."
              className={FIELD_CLASS}
            />
          </div>

          <div>
            <label htmlFor="brief-reflection" className="mb-1.5 block text-sm font-medium">
              6. Reflexão crítica (o que alteraste ou rejeitaste na resposta da IA)
            </label>
            <textarea
              id="brief-reflection"
              rows={3}
              value={brief.criticalReflection}
              onChange={(e) =>
                setBrief((prev) => ({ ...prev, criticalReflection: e.target.value }))
              }
              placeholder="Que suposição da IA corrigiste ou que complexidade decidiste remover?"
              className={FIELD_CLASS}
            />
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            {!briefHasContent && (
              <p className="text-xs text-subtle">
                Preenche pelo menos um campo para activar a cópia e a descarga do Mini Project Brief.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!briefHasContent}
                  onClick={() => handleCopy(formattedBrief, "brief", "Mini Project Brief")}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  {copiedTarget === "brief" ? (
                    <>
                      <Check size={14} aria-hidden />
                      Brief copiado
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden />
                      Copiar Brief (Markdown)
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!briefHasContent}
                  onClick={handleDownloadBrief}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-border px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  <Download size={14} aria-hidden />
                  Descarregar .md
                </button>
              </div>

              {briefHasContent && (
                <button
                  type="button"
                  onClick={handleResetBrief}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                >
                  <RotateCcw size={13} aria-hidden />
                  Limpar rascunho
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
