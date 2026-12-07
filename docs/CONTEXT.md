# PatchPass — contexto de proyecto para retomar sin escanear el código

> Última actualización: 7 dic 2026 (sesión de opencode).
> Este archivo es para que otra IA (o yo en otra sesión) entienda el proyecto de un vistazo.
> Lee también, en este orden: `patchpass-handoff/START-HERE.md`, `patchpass-handoff/AGENTS.md`
> y la spec del módulo que toque en `patchpass-handoff/docs/spec/`.
> Las reglas duras están en `patchpass-handoff/AGENTS.md` (no las repitas ni las inventes).

---

## 1. Qué es PatchPass (una frase)

Una GitHub App para mantenedores: un agente de IA que abre un pull request debe poner en la
descripción un **pasaporte firmado** con la wallet de su agente Concordium; PatchPass verifica
firma + registro (CIS-8004) + dueño verificado + strikes, y decide `accepted` / `needs_review` /
`blocked`. Modo por defecto: `observe` (no aplica nada). Un mantenedor puede marcar spam con tres
botones de motivo, lo que crea un **strike firmado contra la cuenta del dueño**, anclado on-chain
con una transferencia de 1 microCCD y un memo (hash del registro).

- El depósito x402 ("boleto") **se recortó el 2 dic 2026**: NO construir `ticket`/custodia/x402.
- Plan B de la entrega = `observe` + `verified-owner` + strikes con ancla. Es la misma idea reducida.
- Strikes = freno, no destierro. Sigue a la cuenta del dueño, no a la persona.

## 2. Hackathon y plazos

- Concordium Trusted Agents Hackathon (Encode Club + Concordium), **solo testnet**.
- Cierre: **mié 9 dic 2026 23:59 UTC** (18:59 Colombia, UTC-5). Envío previsto: **mar 8 dic**.
- Congelación de funciones propuesta: **dom 6 dic 20:00** (ya pasada; el calendario se atrasó).
- Se juzga por **profundidad de integración** y **camino creíble a producción con usuarios reales**,
  no por conteo de transacciones ni por el pitch. Entrega: repo público, video <=3 min, enlace a
  CCDExplorer/CCDScan y plan de salida a producción.
- Grant de 75M CCD: por invitación, "el dinero sigue al uso real". No es automático.
- Competencia estimada: ~200 proyectos (no verificado). Muchos simulan la liquidación.

## 3. Estado actual del repositorio (verificado el 7 dic 2026)

- Rama `main`. Últimos commits:
  - `acf4b95 docs: add PatchPass submission README draft`
  - `37792a1 chore: scaffold PatchPass project structure` (archivos vacíos)
  - `a6fd058 docs: add mobile development environment note`
- **El frontend de v0 ya está en la raíz** (se movió desde `project/`, que se eliminó):
  `app/`, `components/`, `lib/`, `public/`, `package.json`, `pnpm-lock.yaml`, `tsconfig.json`,
  `next.config.mjs`, `postcss.config.mjs`, `components.json`, `next-env.d.ts`.
- El frontend **corre**: `pnpm dev` levanta Next 16.4.6 en `http://localhost:3000`; `/`,
  `/how-it-works`, `/install`, `/pr/acme-widgets-112`, `/owner/<cuenta>`, `/agent/<token>`
  devuelven **200** sin errores en el log. (No se corrió `pnpm build` todavía.)
- `node_modules/` y `.next/` existen pero están ignorados.
- **Cambios sin commitear**: 68 entradas en `git status` (todo el frontend movido + borrado de
  `.gitkeep` + `lib/contracts.ts` real que reemplaza el vacío). No se ha hecho commit del frontend.
- El commit del README **no se pudo pushear**: este entorno no tiene credenciales de GitHub.
  Para subir: `git push origin main` desde la terminal de Ervin. Ojo: ese push también sube
  `37792a1` (scaffold con archivos vacíos).
- `project.zip` (430 KB) sigue en la raíz, sin trackear. Pendiente decidir si se borra.
- `patchpass-handoff/` está en la raíz, **sin trackear**; Ervin pidió **no commitearla**.

### 3.1 El kit de handoff (fuente de verdad)

La carpeta `patchpass-handoff/` tiene los archivos reales. **En la raíz del repo hay placeholders
vacíos (0 bytes)** de varios de ellos; el contenido real está solo aquí:

| Archivo real en `patchpass-handoff/` | Placeholder vacío en la raíz | Para qué |
|---|---|---|
| `AGENTS.md` | `AGENTS.md` (0 B) | Reglas del repo para la IA |
| `agents/AGENTS.md` | `agents/AGENTS.md` (0 B) | Reglas de los agentes demo |
| `.env.example` | `.env.example` (0 B) | Nombres de variables (sin valores) |
| `docs/spec/*.md` (7) | `docs/spec/*.md` (0 B) | Specs de cada módulo |
| `docs/spec/webhook.md` | — | Spec de T6 |
| `scripts/d-registry.mjs` | `scripts/d-registry.mjs` (0 B) | Probe del registro (solo lectura) |
| `scripts/d-keys.mjs` | — | Firna/envía desde script (C2) |
| `scripts/check-task.mjs` | — | Guarda para correr tras cada tarea |
| `docs/sandbox/patchpass.yml` | — | Config de ejemplo del repo sandbox |

Por eso: `node scripts/d-registry.mjs` de la raíz **no funciona** (está vacío); usar
`node patchpass-handoff/scripts/d-registry.mjs`. Lo mismo con las specs: leerlas de
`patchpass-handoff/docs/spec/`.

## 4. Stack

- TypeScript, Next.js App Router (16.4.6), React 19, Tailwind 4, shadcn/@base-ui.
- Node **v22.22.2**; pnpm **12.3.4** vía corepack (`corepack enable` + `corepack prepare pnpm@12.3.4 --activate`).
- `@concordium/web-sdk` debe quedar **exacto 12.1.0** (sin `^` ni `~`). Aún NO está instalado.
- Drizzle + Neon Postgres, Octokit, vitest (aún no instalados; llegan con T1/T6).
- `package.json` actual se llama `my-project` (v0); renombrar es opcional.

### Comandos útiles

```bash
corepack enable
corepack prepare pnpm@12.3.4 --activate
pnpm install --fetch-timeout=900000 --network-concurrency=4   # la red es lenta; sin esto falla
pnpm dev                                                     # http://localhost:3000
pkill -f "next dev"                                          # detener el dev server
node patchpass-handoff/scripts/d-registry.mjs [TOKEN_ADDRESS]
node patchpass-handoff/scripts/check-task.mjs [--run] [--build] [--only "..."] [--allow "..."]
```

## 5. Verificado en esta sesión (con evidencia)

Todo esto se comprobó contra el MCP alojado de Concordium desde esta máquina:

- `https://agent-registry-mcp.concordium.com/mcp` responde **HTTP 200**, **41 herramientas**.
  - Herramientas: `agent_by_external_reference`, `agent_by_token_address`, `agent_history`,
    `agent_of`, `agent_registry_capabilities`, `agents_by_owner`, `build_agent_badge`,
    `build_agent_card`, `build_cis8_canonical_bytes`, `build_cis8_register`, `build_cis8_revoke`,
    `build_cis8_update_metadata`, `build_register`, `build_revoke`, `build_set_agent_uri`,
    `build_set_agent_wallet`, `build_set_external_reference`, `build_set_external_registries`,
    `build_set_metadata`, `build_transfer`, `build_transfer_admin`, `build_update_operator`,
    `build_upgrade`, `check_account_badges`, `check_badge`, `contract_info`,
    `get_agent_wallet`, `get_agent_wallet_nonce`, `get_badge_json`, `get_metadata`, `is_active`,
    `list_agents`, `network_status`, `owner_of_key`, `parse_token_address`,
    `recent_registrations`, `recent_transfers`, `search_agents`,
    `set_agent_wallet_canonical_bytes`, `token_address`, `verify_agent_card`.
- **El MCP alojado SÍ acepta `network`** (`devnet | testnet | mainnet`; por defecto `mainnet`).
  → **Siempre pasar `network: "testnet"`.**
- `contract_info(network=testnet)` devuelve:
  - CIS-8004: **índice 12802, subindex 0**; admin `3whdieGHx43KKRwQYbC5pAUdmWZ61B7yreNRU9i36MtdCvajR8`.
  - CIS-8: **índice 12801, subindex 0**.
  - (Antes eran "valores de terceros"; el MCP oficial confirma que 12802/12801 son los de testnet.)
- `setAgentWallet` (leído de `tools/list` en esta sesión; **no** probado end-to-end):
  - Mensaje canónico de **162 bytes**:
    `"CIS-8004/v1/setAgentWallet"` (26) + `token_id` u64 LE (8) + `owner` (32) +
    `new_wallet` (32) + `wallet_set_nonce` u64 LE (8) + `deadline` u64 LE (8) +
    `contract_address` (16) + `genesis_hash` (32).
  - Se firma con **ed25519 puro, SIN el prefijo de `signMessage`**, con la clave de la **nueva** wallet.
  - `signature_hex` = firma raw de 64 bytes (se envuelve como `AccountSignatures`) o mapa serializado.
  - `deadline_unix_ms` debe ser el mismo al construir los bytes y al enviar.
  - Nonce: `get_agent_wallet_nonce`. El **dueño actual firma y envía** la TX.
  - No se reprodujo el flujo completo; si la firma no cuadra, revisar la descripción de la
    herramienta antes de tocar el mensaje.
- `build_register`: exige `sender` y `network`; `agent_uri` y `metadata_hash_hex` son opcionales.
  La variante `Cis10` de `external_reference` **rechaza en DevNet/TestNet en vivo**.
- `check_badge`: `id` puede ser dirección de badge o cuenta; devuelve veredicto del badge.
- `verify_agent_card`: baja `agent_uri` (si `fetch=true`), hashea y compara con `metadata_hash`.

## 6. Bloqueos y pendientes inmediatos

1. **C1 (compuerta) sin cerrar**: falta un agente registrado en testnet para correr
   `node patchpass-handoff/scripts/d-registry.mjs <TOKEN_ADDRESS>`. La primera mitad (tools/list +
   contract_info) **ya pasó**.
2. **C0 sin hacer** (lo hace Ervin en la wallet): crear `ownerA`, `ownerB`, `walletGood`,
   `walletSpam`, `issuer`; pedir CCD; ~10 CCD a cada wallet de agente; identidad
   "Concordium testnet IP" para `ownerA`; registrar el agente bueno con `ownerA`
   (portal Developer o MCP); fijar `setAgentWallet` con el método de arriba.
3. **C2 sin correr**: `d-keys.mjs --selftest` y luego la corrida real con `--send` (misma pieza para
   M2, M5 y anclas). Usar una wallet SOLO de testnet.
4. **T1 sin hacer**: falta `@concordium/web-sdk@12.1.0` exacto, vitest, `.github/workflows/ci.yml`
   real, `THIRD_PARTY_NOTICES.md`, y el `.gitignore` endurecido (`*.pem`, `*.export`; el actual no
   los tiene). El `package.json` actual no tiene script `test`.
5. **README** es un borrador con placeholders: 68 `{{FILL}}`, 12 `{{CHECK}}`, 19 `{{S3}}`.
   Antes de publicar: `grep -n '{{' README.md` no debe imprimir nada.
6. **Sin usuarios externos**: no hay mantenedores ni instalaciones reales todavía.
7. **Sin commit del frontend**; pushear requiere credenciales de Ervin.

## 7. Estructura del repo (después del movimiento)

```
app/                      dashboard (v0) + rutas dinámicas [token], [account], [id]
components/               componentes UI (v0)
lib/contracts.ts          formas de datos (fuente de verdad; NO cambiar sin pedir)
lib/sample-data.ts        datos de ejemplo (v0)
lib/data.ts               datos del panel (v0; T10 lo conecta a datos reales)
lib/explorer.ts           enlaces a explorador
lib/format.ts             formateo
lib/utils.ts, lib/views.ts utilidades de v0
lib/github/               (vacío) webhook/checks -> T6/T8
lib/passport/             (vacío) pasaporte -> T4
lib/policy/               (vacío) motor de política -> T7
lib/registry/             (vacío) lecturas del registro -> T3
agents/                   (vacío) agentes demo -> T2/T11
scripts/                  (vacío) -> vendrá de patchpass-handoff/scripts + verify-strike.mjs (T9)
docs/spec/                (vacío) -> usar patchpass-handoff/docs/spec/
patchpass-handoff/        kit real (NO commitear)
project.zip               sobra; pendiente borrar
```

## 8. Reglas duras (resumen; el detalle está en `patchpass-handoff/AGENTS.md`)

- **Nunca** pedir, imprimir, loggear ni commitear claves, frase semilla o tokens. Solo testnet.
- Una tarea a la vez; antes de codificar, repetir la tarea y su prueba de éxito en 2 líneas.
- Tocar **solo** los archivos que la tarea nombra. Nada de refactors.
- **No inventar** direcciones, nombres de herramientas MCP, funciones del SDK ni campos. Si no se
  sabe: decir "no sé" y cómo averiguarlo.
- Si spec y código discrepan, o falta algo: parar y preguntar.
- Si un paso falla dos veces: parar y reportar.
- `@concordium/web-sdk` exacto **12.1.0**. No actualizar.
- `app/`, `components/` y los cinco `lib/` de v0 no se tocan salvo que la tarea lo diga (T10 es la
  excepción: usar `--allow`).
- Responder en español, corto. Código/comentarios/nombres/commits en inglés.

## 9. Plan de pasos

### 9.1 Pasos de Concordium (C0–C9)

| Paso | Qué | Éxito |
|---|---|---|
| C0 | Cuentas + agente registrado (wallet/portal) | `TOKEN_ADDRESS` y dueño correcto |
| C1 | Leer el registro desde código (`d-registry.mjs`) | Imprime dueño, wallet, estado, tarjeta, insignia |
| C2 | Firmar/enviar desde script (`d-keys.mjs`) | `--selftest` ok, envío con hash y memo visible |
| C3 | Lector del registro en TS (T3) | tests con respuestas reales + `tsc` limpio |
| C4 | Pasaporte (T4) | vector de la spec + tests |
| C4b | Agentes demo (T11) | `--dry-run` y PR bueno / PR de spam |
| C5 | Política (T7) | tabla de decisión + tests |
| C6 | Escena del agente transferido | `d-registry.mjs` muestra wallet borrada |
| C7 | Webhook con decisión (T8) | PR bueno verde / transferido rojo (`WALLET_MISMATCH`) |
| C8 | Strikes y ancla (T9) | ventana 60 s, ancla con memo, `verify-strike.mjs` ok |
| C9 | Datos reales del panel (T10) | aceptación de `data.md` en testnet |

### 9.2 Tareas de código (T1–T11)

- **T1** scaffold: verificar `pnpm install/tsc/build`, vitest, `.gitignore` endurecido, CI, LICENSE,
  `THIRD_PARTY_NOTICES.md`. No reescribir `AGENTS.md`/`.env.example`.
- **T2** `agents/github.ts` (fork, sync, PR) + smoke en `SANDBOX_REPO` con token clásico `public_repo`.
- **T3** `lib/registry/` (lee el registro, devuelve `AgentRecord`).
- **T4** `lib/passport/` (canonical, firma, verificación; vecino de `lib/canonical.ts`).
- **T6** webhook: `app/api/github/webhook/route.ts` + `lib/github/`, HMAC, dedupe, check + 3 botones.
- **T7** `lib/policy/` (config, decide, actions, reasons; lógica pura).
- **T8** conectar webhook con decisión (necesita T3/T4/T6/T7); guarda en `pr_checks`.
- **T9** `lib/strikes/`, `/api/jobs/tick`, `/api/owner/[account]`, `scripts/verify-strike.mjs`.
- **T10** datos reales del panel (`lib/data-map.ts`, `lib/data.ts`, `USING_SAMPLE_DATA = false`).
- **T11** agentes demo (`agents/env.ts`, `change.ts`, `good.ts`, `spam.ts`, `make-env.ts`).

Dependencias: T3←(salida de C1), T4←spec, T7 independiente, T6 independiente, T8←T3/T4/T6/T7,
T9←T4/T6, T10←T8/T9, T11←T2/T4.

## 10. Nombres y variables (sin valores)

Cuentas testnet: `ownerA` (dueño verificado del agente bueno), `ownerB` (dueño del agente spam,
recibe el strike), `walletGood` y `walletSpam` (firman pasaportes, ~10 CCD cada una), `issuer`
(firma strikes y envía anclas, >=1 CCD). Ya **no** se usan `custody` ni `sponsor`.

Variables (nombres; ver `patchpass-handoff/.env.example`): `PATCHPASS_NETWORK`, `GITHUB_APP_ID`,
`GITHUB_APP_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET`, `DATABASE_URL`, `GRPC_HOST`, `GRPC_PORT`,
`MCP_URL`, `ISSUER_ACCOUNT`, `ISSUER_KEY_HEX`, `DISPUTE_WINDOW_SECONDS`, `CRON_SECRET`,
`SANDBOX_REPO`, `GITHUB_AGENT_TOKEN`, `GOOD_AGENT_TOKEN`, `GOOD_WALLET_ADDRESS`,
`GOOD_WALLET_KEY_HEX`, `SPAM_AGENT_TOKEN`, `SPAM_WALLET_ADDRESS`, `SPAM_WALLET_KEY_HEX`.

## 11. Decisiones ya tomadas

- Proyecto principal: **PatchPass**. Respaldo: Allowance diferenciada (solo si C1 falla).
- **Depósito x402 recortado** (2 dic). Núcleo = observe + verified-owner + strikes con ancla.
- Modo por defecto `observe`; `verified-owner` es gratis; no se cobra nada.
- Strike se ancla con transferencia de 1 microCCD + memo CBOR (hash SHA-256 del registro firmado),
  tras ventana de disputa (72 h; 60 s en la demo).
- No commitear `patchpass-handoff/` ni claves. No reutilizar código de proyectos anteriores sin
  declararlo.

## 12. Cómo retomar (checklist para la próxima IA)

1. Leer este archivo + `patchpass-handoff/START-HERE.md` + `patchpass-handoff/AGENTS.md`.
2. Leer solo la spec del módulo de la tarea (`patchpass-handoff/docs/spec/<modulo>.md`).
3. Confirmar estado: `git status --short`, `git log --oneline -3`, ¿corre `pnpm dev`?
4. Si la tarea es de Concordium y falta el `TOKEN_ADDRESS`, pedirlo; no inventar direcciones.
5. Antes de codificar: repetir tarea + prueba de éxito. Tocar solo los archivos nombrados.
6. Al terminar: `node patchpass-handoff/scripts/check-task.mjs --run` y reportar qué se verificó
   (con salida pegada) y qué solo se asumió.
7. Si algo falla dos veces: parar y reportar.

## 13. Fuentes internas

- Kit completo y tareas: `patchpass-handoff/START-HERE.md`.
- Reglas: `patchpass-handoff/AGENTS.md`, `patchpass-handoff/agents/AGENTS.md`.
- Specs: `patchpass-handoff/docs/spec/{passport,policy,strikes,data,agents,webhook,registry-notes}.md`.
- Variables: `patchpass-handoff/.env.example`.
- Guarda: `patchpass-handoff/scripts/check-task.mjs`.
- README de entrega (borrador): `README.md`.
- Plan largo/histórico: no existe en el repo (`docs/PLAN.md` está vacío).
