# 🛡️ security-25

**Tu agente de IA escribió la app. Ahora hazla segura antes de lanzarla.**

`security-25` es un skill para agentes de programación con IA (Claude Code y cualquier
agente que lea instrucciones en markdown) que **ejecuta una auditoría de seguridad de 25
puntos en tu proyecto, corrige lo que encuentra, prueba las correcciones y escribe un
informe**, adaptando cada punto a tu stack.

> Pensado para apps hechas con vibe coding, proyectos personales y MVPs: los que salen a
> producción con `CORS: *`, una API key en el código y una ruta de admin que cualquiera puede abrir.

[English](README.md) · [Türkçe](README.tr.md) · **Español** · [简体中文](README.zh-CN.md) · [Português](README.pt-BR.md)

![security-25 encontrando y corrigiendo fallos en la app de demo](assets/demo.gif)

---

## Qué hace

```
Tú:     "Asegura mi app antes del lanzamiento"
Agente: 1. Descubre   → stack, rutas, autenticación, subidas, pagos
        2. Audita     → 25 puntos (con subagentes en paralelo en proyectos grandes)
        3. Verifica   → confirma cada hallazgo en el código, descarta falsos positivos
        4. Corrige    → el cambio más pequeño que cierra cada fallo
        5. Prueba     → escribe tests de seguridad + peticiones reales al servidor
        6. Informa    → SECURITY-REPORT.md: ✅ ya estaba / 🔧 corregido / ⚠️ paso manual
```

**Nunca** hace commit, despliega, revoca claves ni reescribe el historial de git sin
preguntarte, y nunca muestra los valores de tu `.env`. Responde y escribe el informe en tu idioma.

## Los 25 puntos

| # | Punto | # | Punto |
|---|-------|---|-------|
| 1 | Autenticación robusta (2FA, sin enumeración de cuentas) | 14 | Cabeceras de seguridad (CSP, HSTS…) |
| 2 | API keys fuera del código y del cliente | 15 | Cookies de sesión seguras |
| 3 | Base de datos protegida (mínimo privilegio, RLS) | 16 | Protección CSRF |
| 4 | HTTPS obligatorio | 17 | Restablecimiento de contraseña con caducidad y de un solo uso |
| 5 | Contraseñas con hash (bcrypt/argon2) | 18 | Límites de tipo y tamaño en subidas |
| 6 | Validación en el servidor | 19 | Precios y pagos validados en el servidor |
| 7 | Protección XSS | 20 | Debug desactivado en producción |
| 8 | Registro de actividad sospechosa | 21 | Dependencias vulnerables actualizadas |
| 9 | Rutas de admin e IDOR | 22 | Paquetes sin uso eliminados |
| 10 | Consultas parametrizadas (sin SQLi) | 23 | Archivos expuestos (`.env`, `.git`, copias de seguridad) |
| 11 | Variables de entorno | 24 | Secretos en el historial de git |
| 12 | Límite de peticiones | 25 | Claves filtradas revocadas y rotadas |
| 13 | CORS restringido | | |

Detalles de cada punto: [`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md).

Funciona con Next.js, Supabase, Firebase, Node/Express, Laravel, Django, Rails, Go y más.

## Instalación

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

### Otros agentes (Cursor, Codex, Copilot, Gemini CLI…)

El skill es markdown. Indica a tu agente el archivo
[`SKILL.md`](plugins/security-25/skills/security-25/SKILL.md) o pégalo en tus reglas /
`AGENTS.md` y pídele que ejecute la auditoría.

## Uso

Abre tu proyecto y di:

- "Asegura mi app antes del lanzamiento"
- "Ejecuta la auditoría de seguridad de 25 puntos"
- "¿Es seguro desplegar este proyecto?"

## GitHub Action: audita cada pull request

Ejecuta el skill en cada PR en modo **solo lectura** y publica los hallazgos como un
comentario. Nunca modifica tu código en CI.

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
          language: Español
```

Se basa en [`anthropics/claude-code-action`](https://github.com/anthropics/claude-code-action),
así que también necesita la Claude GitHub App instalada en el repositorio.
Ejemplo completo: [`examples/github-action/`](examples/github-action/security-25.yml).

## Pruébalo con las demos vulnerables

| Demo | Stack | Fallos plantados |
|------|-------|------------------|
| [`demo/`](demo) | Node + Express + SQLite | 18 ([lista](demo/EXPECTED-FINDINGS.md)) |
| [`demo-nextjs-supabase/`](demo-nextjs-supabase) | Next.js 16 + Supabase | 17: clave service-role en el navegador, RLS desactivado, autoescalada a `is_admin`, server actions sin protección… ([lista](demo-nextjs-supabase/EXPECTED-FINDINGS.md)) |

Tras la auditoría, la demo de Express queda como
[`examples/demo-hardened/`](examples/demo-hardened): 20 correcciones, 13 tests de seguridad
y un [`SECURITY-REPORT.md`](examples/demo-hardened/SECURITY-REPORT.md).

⚠️ Nunca despliegues las demos.

## Aviso

Este skill hace que un agente de IA sea mucho más minucioso, pero no sustituye a una
prueba de penetración profesional. Revisa cada cambio que haga.

## Contribuir

Nuevos puntos, consejos por stack, traducciones y demos para otros stacks son muy
bienvenidos: ver [CONTRIBUTING.md](CONTRIBUTING.md).

## Licencia

[MIT](LICENSE). Si te ha sido útil, una ⭐ ayuda a que otros lo encuentren.
