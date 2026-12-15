/**
 * Repositório curado de desafios e modelos de prompts para o AI Project Lab.
 *
 * Os desafios descrevem problemas reais sem impor antecipadamente uma solução
 * tecnológica específica, incentivando a análise crítica antes da implementação.
 */

export type ProblemCategoryId =
  | "universidade"
  | "educacao"
  | "mobilidade"
  | "comercio"
  | "servicos"
  | "comunidade"
  | "produtividade";

export type CategoryFilter = "todas" | ProblemCategoryId;

export type ComplexityLevel = "inicial" | "intermédio" | "avançado";

export interface ProblemCategory {
  id: ProblemCategoryId;
  label: string;
  description: string;
}

export interface CuratedChallenge {
  id: string;
  title: string;
  category: ProblemCategoryId;
  description: string;
  affectedAudience: string;
  guidingQuestions: readonly string[];
  complexity: ComplexityLevel;
  tags: readonly string[];
}

export type CriticalFocusId =
  | "pressupostos"
  | "simplificacao"
  | "alternativas"
  | "lacunas"
  | "criterios";

export interface CriticalPromptPreset {
  id: CriticalFocusId;
  label: string;
  summary: string;
  instruction: string;
}

export interface LabProblem {
  id: string;
  source: "curated" | "custom";
  title: string;
  category: ProblemCategoryId | "personalizado";
  description: string;
  affectedAudience?: string;
  guidingQuestions?: readonly string[];
  complexity?: ComplexityLevel;
  tags?: readonly string[];
}

export interface CustomProblemInput {
  title?: string;
  description: string;
  category?: ProblemCategoryId | "personalizado";
  affectedAudience?: string;
}

export type CustomProblemResult =
  | { ok: true; problem: LabProblem }
  | { ok: false; error: string };

export interface GeneratedPrompt {
  kind: "initial" | "critical";
  title: string;
  subtitle: string;
  text: string;
}

export const PROBLEM_CATEGORIES: readonly ProblemCategory[] = [
  {
    id: "universidade",
    label: "Universidade",
    description: "Vida académica, secretarias, coordenação de equipas e campus.",
  },
  {
    id: "educacao",
    label: "Educação",
    description: "Estudo, partilha de materiais, mentoria e apoio entre pares.",
  },
  {
    id: "mobilidade",
    label: "Mobilidade",
    description: "Deslocações diárias, transportes colectivos e partilha de trajectos.",
  },
  {
    id: "comercio",
    label: "Comércio",
    description: "Pequenos negócios, abastecimento local e gestão de vendas.",
  },
  {
    id: "servicos",
    label: "Serviços",
    description: "Saúde de proximidade, entregas e serviços locais.",
  },
  {
    id: "comunidade",
    label: "Comunidade",
    description: "Problemas de bairro, serviços públicos e oportunidades locais.",
  },
  {
    id: "produtividade",
    label: "Produtividade",
    description: "Empregabilidade inicial, organização e finanças pessoais.",
  },
] as const;

export const CURATED_CHALLENGES: readonly CuratedChallenge[] = [
  {
    id: "uni-filas-secretaria",
    title: "Filas e falta de visibilidade nos pedidos da secretaria académica",
    category: "universidade",
    description:
      "Estudantes perdem horas em filas presenciais para pedir declarações, certificados ou revisões de notas, sem saber em que estado se encontra o processo nem quando precisam realmente de voltar ao balcão.",
    affectedAudience: "Estudantes universitários e funcionários administrativos das secretarias.",
    guidingQuestions: [
      "Que tipos de pedidos geram mais deslocações repetidas ao campus?",
      "Qual é a informação mínima que evitaria uma viagem desnecessária do estudante?",
      "Como funcionaria o atendimento para quem tem acesso limitado à Internet?",
    ],
    complexity: "intermédio",
    tags: ["atendimento", "secretaria", "campus"],
  },
  {
    id: "uni-trabalhos-grupo",
    title: "Coordenação desigual e perda de versões em trabalhos académicos de grupo",
    category: "universidade",
    description:
      "Grupos de estudantes com horários distintos e ligações instáveis acumulam ficheiros com nomes confusos em chats de grupo, sem clareza sobre quem assumiu cada parte nem o que falta entregar.",
    affectedAudience: "Estudantes universitários em projectos e cadeiras práticas.",
    guidingQuestions: [
      "O problema principal é falta de ferramentas ou falta de visibilidade de responsabilidades?",
      "Como acomodar colegas que trabalham sobretudo a partir do telemóvel?",
      "Que sinal simples mostraria atrasos antes da véspera da entrega?",
    ],
    complexity: "inicial",
    tags: ["colaboração", "estudantes", "prazos"],
  },
  {
    id: "edu-acervo-apontamentos",
    title: "Apontamentos e enunciados dispersos por dezenas de grupos de mensagens",
    category: "educacao",
    description:
      "Resumos, sebentas e provas de anos anteriores circulam de forma desorganizada em grupos temporários, tornando difícil para novos alunos encontrar material fiável por disciplina e tema.",
    affectedAudience: "Estudantes do ensino superior e secundário, especialmente nos primeiros anos.",
    guidingQuestions: [
      "Como distinguir material actualizado e correcto de apontamentos desactualizados?",
      "Que organização mínima (curso, ano, cadeira) torna a busca imediata?",
      "Que cuidados são precisos com direitos de autor e integridade académica?",
    ],
    complexity: "inicial",
    tags: ["estudo", "materiais", "pesquisa"],
  },
  {
    id: "edu-explicadores-pares",
    title: "Dificuldade em ligar caloiros a colegas disponíveis para explicações",
    category: "educacao",
    description:
      "Estudantes com dificuldades em cadeiras estruturantes não sabem quais os colegas mais avançados que dominam a matéria e têm disponibilidade para sessões de apoio ou grupos de estudo.",
    affectedAudience: "Caloiros, estudantes com cadeiras em atraso e mentores estudantis.",
    guidingQuestions: [
      "O apoio seria gratuito, por troca de conhecimentos ou remunerado?",
      "Como garantir confiança e segurança ao marcar encontros de estudo?",
      "Que informação ajuda um estudante a escolher o mentor certo?",
    ],
    complexity: "inicial",
    tags: ["mentoria", "aprendizagem", "pares"],
  },
  {
    id: "mob-rotas-colectivos",
    title: "Incerteza sobre rotas e pontos de transbordo nos transportes colectivos",
    category: "mobilidade",
    description:
      "Quem se desloca para uma zona desconhecida ou muda de campus tem dificuldade em saber que transporte colectivo apanhar, onde fazer transbordo e qual a estimativa habitual do trajecto.",
    affectedAudience: "Passageiros diários, estudantes deslocados e recém-chegados à cidade.",
    guidingQuestions: [
      "Como manter informação fiável quando paragens e trajectos mudam informalmente?",
      "O que precisa de funcionar mesmo sem dados móveis constantes?",
      "Quem teria motivação para validar ou actualizar os percursos?",
    ],
    complexity: "avançado",
    tags: ["transportes", "rotas", "cidade"],
  },
  {
    id: "mob-boleias-campus",
    title: "Deslocações nocturnas dispendiosas e inseguras à saída das aulas",
    category: "mobilidade",
    description:
      "Estudantes do período pós-laboral que vivem na mesma zona enfrentam tarifas elevadas ou escassez de transporte ao sair da faculdade, sem forma confiável de coordenar partilha de trajecto.",
    affectedAudience: "Estudantes do turno nocturno e condutores da mesma instituição.",
    guidingQuestions: [
      "Como validar que condutor e passageiros pertencem realmente à mesma comunidade?",
      "Que regras mínimas de segurança e confirmação devem existir antes da partida?",
      "Como lidar com cancelamentos de última hora sem deixar alguém isolado?",
    ],
    complexity: "intermédio",
    tags: ["segurança", "campus", "partilha"],
  },
  {
    id: "com-stock-fiado",
    title: "Pequenos vendedores perdem controlo de stock e pagamentos pendentes",
    category: "comercio",
    description:
      "Comerciantes de bairro e estudantes empreendedores registam vendas, encomendas e dívidas de clientes fiéis em cadernos soltos ou de memória, levando a rupturas de stock e esquecimento de cobranças.",
    affectedAudience: "Pequenos comerciantes, vendedores independentes e micro-negócios.",
    guidingQuestions: [
      "Porque é que muitos abandonam folhas de cálculo ao fim de poucos dias?",
      "Quantos segundos pode demorar o registo de uma venda no telemóvel?",
      "Que alerta simples ajuda a evitar ficar sem o produto que mais sai?",
    ],
    complexity: "inicial",
    tags: ["vendas", "stock", "micro-negócios"],
  },
  {
    id: "com-escoamento-agricola",
    title: "Produtores agrícolas locais sem visibilidade de procura nos mercados urbanos",
    category: "comercio",
    description:
      "Pequenos agricultores e cooperativas transportam colheitas perecíveis até à cidade sem saber onde há maior procura ou que preço está a ser praticado, sofrendo quebras e desperdício de mercadoria.",
    affectedAudience: "Pequenos produtores agrícolas, revendedoras de mercado e transportadores.",
    guidingQuestions: [
      "Como funcionaria a comunicação para utilizadores com conectividade intermitente?",
      "Que informação mínima (produto, quantidade, zona e validade) evita viagens perdidas?",
      "Como gerar confiança entre produtor e comprador antes da entrega física?",
    ],
    complexity: "avançado",
    tags: ["agricultura", "abastecimento", "mercados"],
  },
  {
    id: "ser-farmacias-medicamentos",
    title: "Peregrinação entre farmácias para encontrar medicamentos essenciais",
    category: "servicos",
    description:
      "Doentes e familiares percorrem várias farmácias à procura de um medicamento receitado com urgência, sem forma fiável de saber previamente onde existe stock real na sua zona.",
    affectedAudience: "Famílias, doentes crónicos e farmácias comunitárias.",
    guidingQuestions: [
      "Como manter a disponibilidade actualizada sem sobrecarregar o balcão da farmácia?",
      "Que riscos existem se uma informação de stock estiver desactualizada numa urgência?",
      "Que alternativas simples funcionariam sem exigir integração complexa logo na v1?",
    ],
    complexity: "avançado",
    tags: ["saúde", "farmácias", "proximidade"],
  },
  {
    id: "ser-entregas-referencia",
    title: "Atrasos e desencontros em entregas sem moradas normalizadas",
    category: "servicos",
    description:
      "Estafetas independentes e pequenos vendedores enfrentam chamadas repetidas e atrasos porque as moradas dependem de pontos de referência orais e falta visibilidade clara do estado da entrega.",
    affectedAudience: "Estafetas independentes, lojas online locais e destinatários.",
    guidingQuestions: [
      "Como descrever um ponto de entrega quando não existe código postal preciso?",
      "Que estados simples (recolhido, a caminho, entregue) reduzem chamadas repetidas?",
      "Como registar a confirmação de entrega sem depender de hardware caro?",
    ],
    complexity: "intermédio",
    tags: ["logística", "entregas", "localização"],
  },
  {
    id: "comu-avarias-bairro",
    title: "Falta de registo estruturado de avarias de água, energia e iluminação",
    category: "comunidade",
    description:
      "Moradores reportam roturas de água, falhas eléctricas ou candeeiros apagados de forma isolada, sem visibilidade de ocorrências já abertas no mesmo quarteirão nem histórico para acompanhamento comunitário.",
    affectedAudience: "Moradores, comissões de moradores e equipas de manutenção locais.",
    guidingQuestions: [
      "Como evitar duplicação de registos para a mesma rua ou poste?",
      "Que provas ou dados mínimos tornam uma comunicação útil para quem repara?",
      "Como proteger a privacidade de quem submete a ocorrência?",
    ],
    complexity: "intermédio",
    tags: ["bairro", "infra-estrutura", "cidadania"],
  },
  {
    id: "comu-oportunidades-jovens",
    title: "Oportunidades reais de estágio e bolsas perdem-se em boatos e links expirados",
    category: "comunidade",
    description:
      "Jovens estudantes recebem dezenas de anúncios reencaminhados sem data de validade, requisitos claros nem verificação da fonte oficial, perdendo prazos reais ou arriscando esquemas falsos.",
    affectedAudience: "Estudantes finalistas, recém-licenciados e organizações promotoras.",
    guidingQuestions: [
      "Que critérios mínimos provam que uma oportunidade é legítima e ainda está aberta?",
      "Como organizar requisitos para que cada pessoa filtre pelo seu perfil real?",
      "O que fazer automaticamente quando o prazo de candidatura expira?",
    ],
    complexity: "inicial",
    tags: ["estágios", "bolsas", "juventude"],
  },
  {
    id: "prod-primeiro-emprego-tech",
    title: "Recém-formados sem experiência formal têm dificuldade em provar competências",
    category: "produtividade",
    description:
      "Estudantes e autodidactas com projectos académicos ou pessoais não sabem estruturar evidências claras do que sabem resolver, perdendo oportunidades iniciais por currículos genéricos e pouco demonstráveis.",
    affectedAudience: "Estudantes finalistas, juniores em tecnologia e recrutadores locais.",
    guidingQuestions: [
      "Que provas concretas convencem mais uma equipa técnica do que uma lista de linguagens?",
      "Como evitar que o candidato apresente projectos que não sabe explicar em entrevista?",
      "Qual seria a forma mais simples de organizar um primeiro portfólio verificável?",
    ],
    complexity: "intermédio",
    tags: ["carreira", "portfólio", "competências"],
  },
  {
    id: "prod-gastos-estudante",
    title: "Despesas diárias pequenas consomem o orçamento mensal sem se notar",
    category: "produtividade",
    description:
      "Estudantes com mesada ou rendimento limitado ficam sem saldo antes do fim do mês porque gastos frequentes em transporte, dados móveis e alimentação rápida raramente são acompanhados.",
    affectedAudience: "Estudantes universitários e jovens em início de autonomia financeira.",
    guidingQuestions: [
      "Que atrito impede alguém de registar três pequenos gastos num dia?",
      "Qual é a métrica mais útil: saldo diário disponível ou categorias complexas?",
      "Como apresentar alertas úteis sem causar fadiga ao utilizador?",
    ],
    complexity: "inicial",
    tags: ["orçamento", "finanças-pessoais", "hábitos"],
  },
] as const;

export const CRITICAL_PROMPT_PRESETS: readonly CriticalPromptPreset[] = [
  {
    id: "pressupostos",
    label: "Testar pressupostos",
    summary: "Descobre o que a IA assumiu sem confirmar com pessoas reais.",
    instruction:
      "Lista os 5 principais pressupostos escondidos na tua proposta (sobre comportamento dos utilizadores, acesso à Internet, custos ou confiança) e indica uma pergunta concreta que eu deveria fazer a pessoas reais para validar cada um.",
  },
  {
    id: "simplificacao",
    label: "Cortar complexidade",
    summary: "Remove funcionalidades desnecessárias para uma primeira versão realista.",
    instruction:
      "Analisa a solução que propuseste com olhar crítico: que funcionalidades são desnecessárias ou demasiado complexas para uma primeira versão? Reduz a proposta ao mínimo viável que ainda resolve o núcleo do problema.",
  },
  {
    id: "alternativas",
    label: "Alternativa mais simples",
    summary: "Verifica se existe uma abordagem sem código ou de custo muito menor.",
    instruction:
      "Desafia a necessidade de construir uma aplicação completa de raiz. Que alternativa mais simples — usando processos existentes, formulários simples ou canais já usados pelo público — resolveria o mesmo problema com menos custo e risco?",
  },
  {
    id: "criterios",
    label: "História e critérios testáveis",
    summary: "Afina a história de utilizador e torna os critérios claros e verificáveis.",
    instruction:
      "Revê a história de utilizador e os critérios de aceitação que propuseste: reescreve-os de forma concisa («Como [utilizador], quero [acção], para [benefício]») com 3 critérios objectivos e testáveis (incluindo pelo menos 1 caso de erro ou limite).",
  },
  {
    id: "lacunas",
    label: "Lacunas e riscos",
    summary: "Identifica falhas de segurança, privacidade ou cenários ignorados.",
    instruction:
      "Faz uma revisão exigente da proposta: aponta lacunas lógicas, casos-limite ignorados (como falha de rede no telemóvel) e riscos de privacidade ou segurança que precisam de cuidado antes de construir.",
  },
] as const;
