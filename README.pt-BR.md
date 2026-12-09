# 🛡️ security-25

**Seu agente de IA escreveu o app. Agora deixe-o seguro antes de lançar.**

`security-25` é uma skill para agentes de programação com IA (Claude Code e qualquer
agente que leia instruções em markdown) que **executa uma auditoria de segurança de 25
pontos no seu projeto, corrige o que encontra, testa as correções e escreve um
relatório**, adaptando cada verificação à sua stack.

> Feito para apps criados com vibe coding, projetos pessoais e MVPs: aqueles que vão ao ar
> com `CORS: *`, uma API key no código e uma rota de admin que qualquer um consegue abrir.

[English](README.md) · [Türkçe](README.tr.md) · [Español](README.es.md) · [简体中文](README.zh-CN.md) · **Português**

![security-25 encontrando e corrigindo falhas no app de demonstração](assets/demo.gif)

---

## O que faz

```
Você:   "Deixe meu app seguro antes do lançamento"
Agente: 1. Descobre   → stack, rotas, autenticação, uploads, pagamentos
        2. Audita     → 25 verificações (com subagentes em paralelo em projetos grandes)
        3. Verifica   → confirma cada achado no código, descarta falsos positivos
        4. Corrige    → a menor mudança que fecha cada falha
        5. Testa      → escreve testes de segurança + requisições reais ao servidor
        6. Relata     → SECURITY-REPORT.md: ✅ já estava ok / 🔧 corrigido / ⚠️ passo manual
```

Ela **nunca** faz commit, deploy, revoga chaves ou reescreve o histórico do git sem
perguntar, e nunca exibe os valores do seu `.env`. Responde e escreve o relatório no seu idioma.

## As 25 verificações

| # | Verificação | # | Verificação |
|---|-------------|---|-------------|
| 1 | Autenticação forte (2FA, sem enumeração de contas) | 14 | Cabeçalhos de segurança (CSP, HSTS…) |
| 2 | API keys fora do código e do cliente | 15 | Cookies de sessão seguros |
| 3 | Banco de dados protegido (menor privilégio, RLS) | 16 | Proteção contra CSRF |
| 4 | HTTPS obrigatório | 17 | Redefinição de senha com expiração e uso único |
| 5 | Senhas com hash (bcrypt/argon2) | 18 | Limites de tipo e tamanho em uploads |
| 6 | Validação no servidor | 19 | Preço e pagamento validados no servidor |
| 7 | Proteção contra XSS | 20 | Debug desligado em produção |
| 8 | Registro de atividade suspeita | 21 | Dependências vulneráveis atualizadas |
| 9 | Rotas de admin e IDOR | 22 | Pacotes não usados removidos |
| 10 | Consultas parametrizadas (sem SQLi) | 23 | Arquivos expostos (`.env`, `.git`, backups) |
| 11 | Variáveis de ambiente | 24 | Segredos no histórico do git |
| 12 | Limite de requisições | 25 | Chaves vazadas revogadas e trocadas |
| 13 | CORS restrito | | |

Detalhes de cada verificação: [`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md).

Funciona com Next.js, Supabase, Firebase, Node/Express, Laravel, Django, Rails, Go e mais.

## Instalação

### Claude Code (plugin)

```
/plugin marketplace add zeusgromx/security-25
/plugin install security-25@security-25
```

### Claude Code (manual)

```bash
git clone https://github.com/zeusgromx/security-25
cp -r security-25/plugins/security-25/skills/security-25 ~/.claude/skills/
```

### Outros agentes (Cursor, Codex, Copilot, Gemini CLI…)

A skill é markdown puro. Aponte seu agente para o
[`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md) ou cole-o nas suas regras /
`AGENTS.md` e peça para ele executar a auditoria.

## Uso

Abra seu projeto e diga:

- "Deixe meu app seguro antes do lançamento"
- "Execute a auditoria de segurança de 25 pontos"
- "É seguro fazer deploy deste projeto?"

## GitHub Action: audite cada pull request

Executa a skill em cada PR no modo **somente leitura** e publica os achados como um
comentário. Nunca altera seu código no CI.

```yaml
# .github/workflows/security-25.yml
name: security-25
on:
  pull_request:
    types: [opened, synchronize, ready_for_review, reopened]
jobs:
  audit:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: zeusgromx/security-25@v0
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          language: Português
```

É baseada em [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action),
então também precisa do Claude GitHub App instalado no repositório.
Exemplo completo: [`examples/github-action/`](examples/github-action/security-25.yml).

## Teste nas demos vulneráveis

| Demo | Stack | Falhas plantadas |
|------|-------|------------------|
| [`demo/`](demo) | Node + Express + SQLite | 18 ([lista](demo/EXPECTED-FINDINGS.md)) |
| [`demo-nextjs-supabase/`](demo-nextjs-supabase) | Next.js 16 + Supabase | 17: chave service-role no navegador, RLS desligado, autopromoção a `is_admin`, server actions sem proteção… ([lista](demo-nextjs-supabase/EXPECTED-FINDINGS.md)) |

Depois da auditoria, a demo Express fica como
[`examples/demo-hardened/`](examples/demo-hardened): 20 correções, 13 testes de segurança
e um [`SECURITY-REPORT.md`](examples/demo-hardened/SECURITY-REPORT.md).

⚠️ Nunca faça deploy das demos.

## Aviso

Esta skill torna um agente de IA muito mais minucioso, mas não substitui um teste de
invasão profissional. Revise cada mudança que ela fizer.

## Contribuindo

Novas verificações, dicas por stack, traduções e demos para outras stacks são muito
bem-vindas: veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

[MIT](LICENSE). Se isso te ajudou, uma ⭐ ajuda outras pessoas a encontrarem o projeto.
