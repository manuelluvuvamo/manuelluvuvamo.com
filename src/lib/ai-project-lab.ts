import {
  CRITICAL_PROMPT_PRESETS,
  CURATED_CHALLENGES,
  PROBLEM_CATEGORIES,
  type CategoryFilter,
  type CriticalFocusId,
  type CriticalPromptPreset,
  type CuratedChallenge,
  type CustomProblemInput,
  type CustomProblemResult,
  type GeneratedPrompt,
  type LabProblem,
  type ProblemCategoryId,
} from "@/data/ai-project-lab";

export type {
  CategoryFilter,
  CriticalFocusId,
  CriticalPromptPreset,
  CuratedChallenge,
  CustomProblemInput,
  CustomProblemResult,
  GeneratedPrompt,
  LabProblem,
  ProblemCategoryId,
};

const MIN_CUSTOM_DESCRIPTION_LENGTH = 12;
const MAX_CUSTOM_DESCRIPTION_LENGTH = 800;
const MAX_CUSTOM_TITLE_LENGTH = 90;

/** Devolve o rótulo legível de uma categoria ou de um problema próprio. */
export function getCategoryLabel(category: ProblemCategoryId | "personalizado"): string {
  if (category === "personalizado") {
    return "Problema próprio";
  }
  return PROBLEM_CATEGORIES.find((item) => item.id === category)?.label ?? category;
}

/** Filtra os desafios curados por categoria ("todas" devolve a lista completa). */
export function filterChallengesByCategory(
  category: CategoryFilter = "todas",
  challenges: readonly CuratedChallenge[] = CURATED_CHALLENGES
): CuratedChallenge[] {
  if (category === "todas") {
    return [...challenges];
  }
  return challenges.filter((challenge) => challenge.category === category);
}

/**
 * Selecciona um desafio aleatório dentro da categoria pedida.
 * Evita repetir imediatamente o desafio anterior sempre que existam alternativas.
 */
export function pickRandomChallenge(options: {
  category?: CategoryFilter;
  previousId?: string | null;
  challenges?: readonly CuratedChallenge[];
  randomFn?: () => number;
} = {}): CuratedChallenge | null {
  const {
    category = "todas",
    previousId = null,
    challenges = CURATED_CHALLENGES,
    randomFn = Math.random,
  } = options;

  const filtered = filterChallengesByCategory(category, challenges);
  if (filtered.length === 0) {
    return null;
  }

  const withoutPrevious =
    previousId && filtered.length > 1
      ? filtered.filter((challenge) => challenge.id !== previousId)
      : filtered;

  const pool = withoutPrevious.length > 0 ? withoutPrevious : filtered;
  const raw = randomFn();
  const clamped = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999) : 0;
  const index = Math.floor(clamped * pool.length);

  return pool[index] ?? null;
}

/** Converte um desafio curado para o formato unificado usado nos geradores de prompt. */
export function toLabProblem(challenge: CuratedChallenge): LabProblem {
  return {
    id: challenge.id,
    source: "curated",
    title: challenge.title,
    category: challenge.category,
    description: challenge.description,
    affectedAudience: challenge.affectedAudience,
    guidingQuestions: [...challenge.guidingQuestions],
    complexity: challenge.complexity,
    tags: [...challenge.tags],
  };
}

/** Normaliza texto livre removendo espaços duplicados e quebras excessivas. */
function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/** Deriva um título curto a partir da descrição quando o utilizador não indica título. */
function deriveTitleFromDescription(description: string): string {
  const firstSentence = description.split(/[.!?]/)[0]?.trim() || description;
  if (firstSentence.length <= MAX_CUSTOM_TITLE_LENGTH) {
    return firstSentence;
  }
  return `${firstSentence.slice(0, MAX_CUSTOM_TITLE_LENGTH - 1).trimEnd()}…`;
}

/**
 * Valida e estrutura um problema proposto pelo utilizador.
 * Não impõe o uso de API externa e devolve erro explícito para entradas insuficientes.
 */
export function buildCustomProblem(input: CustomProblemInput): CustomProblemResult {
  const cleanDescription = normalizeText(input.description ?? "");

  if (cleanDescription.length < MIN_CUSTOM_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `Descreve o problema com pelo menos ${MIN_CUSTOM_DESCRIPTION_LENGTH} caracteres para gerar um prompt útil.`,
    };
  }

  if (cleanDescription.length > MAX_CUSTOM_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      error: `A descrição não deve ultrapassar ${MAX_CUSTOM_DESCRIPTION_LENGTH} caracteres.`,
    };
  }

  const rawTitle = normalizeText(input.title ?? "");
  const title = rawTitle
    ? rawTitle.slice(0, MAX_CUSTOM_TITLE_LENGTH)
    : deriveTitleFromDescription(cleanDescription);

  const cleanAudience = normalizeText(input.affectedAudience ?? "");
  const category = input.category ?? "personalizado";

  return {
    ok: true,
    problem: {
      id: "custom-problem",
      source: "custom",
      title,
      category,
      description: cleanDescription,
      affectedAudience: cleanAudience || undefined,
    },
  };
}

/**
 * Gera o prompt inicial estruturado para ser copiado para o ChatGPT ou Claude.
 * Orienta a IA a analisar o problema antes de propor arquitectura e funcionalidades.
 */
export function generateInitialPrompt(problem: LabProblem): GeneratedPrompt {
  const categoryLabel = getCategoryLabel(problem.category);
  const audienceLine = problem.affectedAudience
    ? `Público afectado: ${problem.affectedAudience}`
    : "Público afectado: identifica quem sofre mais directamente com este problema.";

  const questionsBlock =
    problem.guidingQuestions && problem.guidingQuestions.length > 0
      ? `\nQuestões iniciais para ter em conta:\n${problem.guidingQuestions
          .map((q) => `- ${q}`)
          .join("\n")}\n`
      : "";

  const text = [
    "Responde em português de forma clara, concisa e estruturada por tópicos curtos (estou a trabalhar num telemóvel e quero evitar textos longos).",
    "",
    "Quero explorar uma ideia de software a partir deste problema real (contexto angolano, uso predominante em telemóvel, possível ligação móvel limitada e orçamento reduzido para uma primeira versão):",
    `Tema (${categoryLabel}): ${problem.title}`,
    `Descrição do problema: ${problem.description}`,
    audienceLine,
    questionsBlock.trimEnd(),
    "",
    "Segue exactamente estes 4 passos:",
    "1. Compreensão: identifica quem é afectado e quais são as necessidades reais. Não assumas que uma aplicação própria é sempre a melhor opção — sugere uma alternativa mais simples ou de baixo custo se fizer sentido.",
    "2. Proposta para v1: propõe uma solução tecnológica simples e económica, com 3 a 5 funcionalidades prioritárias.",
    "3. História de utilizador: transforma a funcionalidade principal em «Como [utilizador], quero [acção], para [benefício]» com 3 critérios de aceitação testáveis.",
    "4. Validação crítica: lista 3 pressupostos a confirmar com pessoas reais e 2 riscos (privacidade, custos ou acesso à Internet).",
    "",
    "Restrições: não inventes dados nem trates as tuas sugestões como decisões finais; mantém cada secção curta e objectiva.",
  ]
    .filter((line, index, arr) => !(line === "" && arr[index - 1] === ""))
    .join("\n");

  return {
    kind: "initial",
    title: "Prompt inicial",
    subtitle: "Copia e cola no ChatGPT ou Claude para explorar o problema e estruturar a proposta.",
    text,
  };
}

/** Gera um prompt de questionamento crítico focado num ângulo específico. */
export function generateCriticalPrompt(
  problem: LabProblem,
  focusId: CriticalFocusId = "pressupostos",
  presets: readonly CriticalPromptPreset[] = CRITICAL_PROMPT_PRESETS
): GeneratedPrompt {
  const preset =
    presets.find((item) => item.id === focusId) ??
    presets[0] ?? {
      id: "pressupostos",
      label: "Testar pressupostos",
      summary: "Questiona suposições da proposta inicial.",
      instruction:
        "Aponta os principais pressupostos da tua resposta e o que precisa de validação com utilizadores reais.",
    };

  const text = [
    `Sobre a proposta anterior para o problema «${problem.title}»:`,
    "",
    preset.instruction,
    "",
    "Responde em português, por pontos curtos e práticos (máximo 1 frase por ponto), distinguindo factos de hipóteses.",
  ].join("\n");

  return {
    kind: "critical",
    title: `Questionamento crítico — ${preset.label}`,
    subtitle: preset.summary,
    text,
  };
}

/** Devolve todos os prompts de questionamento crítico disponíveis para um problema. */
export function generateAllCriticalPrompts(
  problem: LabProblem,
  presets: readonly CriticalPromptPreset[] = CRITICAL_PROMPT_PRESETS
): GeneratedPrompt[] {
  return presets.map((preset) => generateCriticalPrompt(problem, preset.id, presets));
}

export interface MiniProjectBrief {
  problemTitle: string;
  problemStatement: string;
  affectedAudience: string;
  proposedSolution: string;
  priorityFeatures: string;
  userStoryAndCriteria: string;
  criticalReflection: string;
}

export const EMPTY_MINI_BRIEF: MiniProjectBrief = {
  problemTitle: "",
  problemStatement: "",
  affectedAudience: "",
  proposedSolution: "",
  priorityFeatures: "",
  userStoryAndCriteria: "",
  criticalReflection: "",
};

/** Garante um objecto MiniProjectBrief válido mesmo perante dados corrompidos no storage. */
export function sanitizeMiniProjectBrief(raw: unknown): MiniProjectBrief {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...EMPTY_MINI_BRIEF };
  }
  const obj = raw as Record<string, unknown>;
  const pickString = (key: keyof MiniProjectBrief) =>
    typeof obj[key] === "string" ? (obj[key] as string) : "";

  return {
    problemTitle: pickString("problemTitle"),
    problemStatement: pickString("problemStatement"),
    affectedAudience: pickString("affectedAudience"),
    proposedSolution: pickString("proposedSolution"),
    priorityFeatures: pickString("priorityFeatures"),
    userStoryAndCriteria: pickString("userStoryAndCriteria"),
    criticalReflection: pickString("criticalReflection"),
  };
}

/** Verifica se o utilizador já preencheu pelo menos um campo relevante do brief. */
export function hasMiniBriefContent(brief: MiniProjectBrief): boolean {
  return Object.values(brief).some((value) => value.trim().length > 0);
}

/** Formata o Mini Project Brief em Markdown limpo para cópia ou exportação local. */
export function formatMiniProjectBrief(brief: MiniProjectBrief): string {
  const fieldOrPlaceholder = (value: string, fallback: string) =>
    value.trim().length > 0 ? value.trim() : fallback;

  const title = fieldOrPlaceholder(brief.problemTitle, "Ideia de Projecto — AI Project Lab");

  return [
    `# Mini Project Brief: ${title}`,
    "",
    "## 1. Problema identificado",
    fieldOrPlaceholder(brief.problemStatement, "_Por preencher._"),
    "",
    "## 2. Público afectado",
    fieldOrPlaceholder(brief.affectedAudience, "_Por preencher._"),
    "",
    "## 3. Proposta de solução (ou alternativa mais simples)",
    fieldOrPlaceholder(brief.proposedSolution, "_Por preencher._"),
    "",
    "## 4. Funcionalidades prioritárias (3 a 5)",
    fieldOrPlaceholder(brief.priorityFeatures, "_Por preencher._"),
    "",
    "## 5. História de utilizador e critérios de aceitação",
    fieldOrPlaceholder(brief.userStoryAndCriteria, "_Por preencher._"),
    "",
    "## 6. Reflexão crítica (o que questionei, simplifiquei ou alterei na resposta da IA)",
    fieldOrPlaceholder(brief.criticalReflection, "_Por preencher._"),
  ].join("\n");
}

