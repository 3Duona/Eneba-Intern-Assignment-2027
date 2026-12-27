# Project Implementation Step-By-Step Guide

- **Conversation ID:** `23ed4b0f-6da5-4244-8379-092914de1613`
- **Created:** 2026-12-22T16:15:14.432755700Z
- **Last Updated:** 2026-12-22T21:43:17.578330Z
- **Source:** Antigravity App

---

## User *(2026-12-22T16:15:14Z)*

Okay, now i believe i am ready to start implementing this project.
Could you give me a simple not overcomplicated guide, step by step instructions on what i need to do to start properly implementing the project. Need this for myself, not for an agent so i myself can understand the workflow and what must happen where.

> *Tools used: `run_command` (×2), `read_file` (×6)*

## Assistant — `gemini-4-neon-medium` *(2026-12-22T16:15:31Z)*

Here is a simple, plain-English guide to how your workflow works from start to finish, based on your [IMPLEMENTATION_PLAN.md](file:///c:/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/marketplace_project_docs/IMPLEMENTATION_PLAN.md) and [AI_WORKLOG.md](file:///c:/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/marketplace_project_docs/AI_WORKLOG.md).

---

### Step 0: Make sure your local tools & accounts are ready
Before running Session `1A`, check that these are installed and working on your machine (in a normal PowerShell terminal):
- **Local tools (needed for Day 1):**
  - **Node.js (v22) & npm** — for the React frontend
  - **PHP 8.3 & Composer** — for the Laravel backend
  - **Docker Desktop** (running) — to spin up local PostgreSQL 16
  - **Git** — to commit after each session
- **Free hosting accounts (needed by Day 2 / Session `2A`):**
  - **Neon** (PostgreSQL database)
  - **Render** (Laravel backend via Docker)
  - **Vercel** (React frontend)

---

### Step 1: Understand what lives where
Once Session `1A` and `1C` scaffold the code, your repo will have 4 main folders:
- `/backend` — Laravel 12 REST API + PHPUnit tests + `Dockerfile` (deployed to **Render**)
- `/frontend` — React + TypeScript + Tailwind UI (deployed to **Vercel**)
- `/marketplace_project_docs` — Your specs & handoff log (already done; [AI_WORKLOG.md](file:///c:/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/marketplace_project_docs/AI_WORKLOG.md) is the live tracker)
- `/ai-logs` — Exported full AI chat transcripts required for submission (one file per session, e.g. `1A.md`)

---

### Step 2: Follow the exact same 6-step loop for every session
Your plan is broken into 13 small sessions (`1A` through `6`). You don't have to keep everything in your head—just repeat this loop for each one:

1. **Open a fresh chat** (one chat per session keeps the AI focused and your `/ai-logs` clean).
2. **Select the recommended model** listed for that session in [IMPLEMENTATION_PLAN.md](file:///c:/Users/Du
<truncated 2014 bytes>
/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/marketplace_project_docs/STYLE_GUIDE.md) and builds the Store & Product detail pages.
- **Day 3 — Homepage & Cart (`3A` → `3B`)**
  - `3A`: Backend-driven homepage blocks (banner, best sellers, deals) + Homepage UI.
  - `3B`: Cart preview API + `localStorage` cart and `/cart` page.
- **Day 4 — Checkout & Key Delivery (`4A` → `4B`)**
  - `4A`: The most important backend session—safe single-use key allocation, simulated payment (`paid`/`failed`), and double-submit protection.
  - `4B`: Checkout page with the fake test cards (`4242...` for success, `4000...` for decline).
- **Day 5 — Orders & Polish (`5A` → `5B`)**
  - `5A`: Order history + order detail page with copyable digital keys (and `404` protection so users can't see others' orders).
  - `5B`: Mobile layout (`360px`), loading/error states, and visual polish against `/Screenshots`.
- **Day 6 — Final QA & Submission (`6`)**
  - `6`: Test the full purchase flow on your live URLs, fill in the root [README.md](file:///c:/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/README.md), check every box in [PROJECT_SPEC.md](file:///c:/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/marketplace_project_docs/PROJECT_SPEC.md#L152-L166), and verify `/ai-logs` is complete.

---

### 3 Quick Rules to Keep It Stress-Free
1. **Trust [AI_WORKLOG.md](file:///c:/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/marketplace_project_docs/AI_WORKLOG.md):** It tells both you and the next chat exactly where you left off. Make sure the agent updates it at the end of every session.
2. **Don't mix sessions or add extra features:** Stick strictly to the current session's scope (no wishlists, quantity steppers, or real Stripe—they are intentionally cut).
3. **Never skip the chat export:** Exporting to `/ai-logs/<session>.md` right after each session is much easier than hunting down transcripts on Day 6.

Whenever your local tools are ready, open a fresh chat and kick off **Session `1A`**!

## User *(2026-12-22T18:17:19Z)*

okay lets install node.js and php. I think i have node.js, should just check it. what is the install process here?

> *Tools used: `run_command`*

## Assistant — `gemini-4-neon-medium` *(2026-12-22T18:17:27Z)*

### 1. Node.js — Already Installed ✅
I just checked your machine:
- **Node.js:** `v24.15.0`
- **npm:** `11.12.1`

You're completely good to go on Node.js — no need to reinstall anything.

---

### 2. Installing PHP 8.3 + Composer (Windows)

The easiest, cleanest way on Windows is Laravel's official installer script (`php.new`). It installs **PHP 8.3**, **Composer**, and the required extensions in one step without needing XAMPP or manual `PATH` editing.

1. Open a **new PowerShell window** on your computer and run:
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://php.new/install/windows/8.3'))
   ```
2. **Close and reopen** PowerShell (and restart your IDE/editor so it picks up the new `PATH`).
3. Verify PHP, Composer, and PostgreSQL support:
   ```powershell
   php -v
   composer -V
   php -m | Select-String pgsql
   ```
   - You should see **PHP 8.3.x**, **Composer 2.x**, and **`pdo_pgsql`** + **`pgsql`** in the module list.
   - *(If `pdo_pgsql` isn't listed, run `php --ini` to find your `php.ini` file, open it, and remove the `;` in front of `;extension=pdo_pgsql` and `;extension=pgsql`.)*

*(Alternative if you prefer a visual GUI installer: install **Laravel Herd for Windows** from https://herd.laravel.com/windows — it sets up PHP 8.3 + Composer automatically too.)*

---

### 3. Quick check on Git & Docker
In that same PowerShell window, check if you also have Git and Docker Desktop ready for Session `1A`:
```powershell
git --version
docker --version
```
If either says "not recognized", you can install them quickly with `winget` (which is already on your system):
```powershell
winget install Git.Git
winget install Docker.DockerDesktop
```
*(After installing Docker Desktop, open it once so the Docker engine is running before you start Session `1A`.)*

Let me know once you run the PHP install or if you hit any error checking `php -v` or `pdo_pgsql`!

## User *(2026-12-22T18:22:06Z)*

docker windows amd64 is the one i should download yes?
also instaled php, powershell cant seem to see it

> *Tools used: `run_command`*

## Assistant — `gemini-4-neon-medium` *(2026-12-22T18:22:12Z)*

### 1. Docker Desktop: Yes, **Windows AMD64** ✅
I confirmed your system architecture is **`AMD64`**, so **Docker Desktop for Windows – AMD64** is the exact one to download.

---

### 2. Why PowerShell can't see PHP (and how to fix it)
I checked your Windows User `PATH`, and **`C:\Users\Duona\.config\herd\bin`** is already in it — which means **Laravel Herd** installed its PATH entry correctly.

PowerShell usually can't see `php` yet for one of two reasons:

1. **You used the same PowerShell window**
   - Close PowerShell completely and open a **brand-new** PowerShell window, then try `php -v`.
2. **Herd hasn't finished its first launch yet** (most common with Laravel Herd)
   - Open the **Laravel Herd** app from your Start Menu and complete its quick setup screen (that's when it downloads PHP and puts `php` & `composer` into `C:\Users\Duona\.config\herd\bin`).
   - Also make sure **PHP 8.3** is selected/installed inside Herd's **PHP** tab.

Once you do that, open a **new** PowerShell window and run:
```powershell
php -v
composer -V
php -m | Select-String pgsql
```
If `php -v` still isn't recognized after opening Herd and restarting PowerShell, paste the output of `dir "$env:USERPROFILE\.config\herd\bin"` and I'll pinpoint it right away.

## User *(2026-12-22T18:24:27Z)*

okay opened herd, do a quick run down what to check uncheck on first setup. Like: (install helper service) yes or no here.

## Assistant — `gemini-4-neon-medium` *(2026-12-22T18:24:27Z)*

Here's the quick rundown for Laravel Herd's first-time setup (you only need Herd for the **PHP 8.3** and **Composer** CLI tools):

- **Install Helper Service** (for Nginx / `.test` local domains): **Uncheck / Skip** if it lets you — we'll just use `php artisan serve` (`http://127.0.0.1:8000`) and Docker for Postgres. *(If the wizard requires it to continue, clicking Yes is totally harmless.)*
- **PHP version:** Choose **PHP 8.3** (if it auto-installs 8.4, you can add/select **8.3** in Herd's **PHP** tab right after).
- **Node.js / NVM:** **Uncheck / Skip** — you already have Node `v24.15.0` installed.
- **Herd Pro / Extra Services (Databases, Mail, etc.):** **Skip** — you only need the free version since Postgres will run in Docker.
- **Start Herd on login (in Settings):** **Uncheck** — `php` and `composer` still work in PowerShell even when the Herd app is closed.

Once setup finishes, open a **new** PowerShell window and run:
```powershell
php -v
composer -V
php -m | Select-String pgsql
```
If those three work (showing PHP 8.3, Composer, and `pdo_pgsql`), you're all set on PHP!

## User *(2026-12-22T18:25:40Z)*

herd studio? needed or not

## Assistant — `gemini-4-neon-medium` *(2026-12-22T18:25:40Z)*

**No — skip/uncheck it.** Herd Studio is an optional extra tool you don't need for this project.

## User *(2026-12-22T19:18:30Z)*

what options on docker: WSL2 on per user?
also allow windows containers?

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:18:30Z)*

- **Use WSL 2 instead of Hyper-V:** **Check (Yes)** — PostgreSQL and our Laravel Dockerfile are Linux containers, and WSL 2 is much faster and lighter.
- **Allow Windows Containers:** **Uncheck (No)** — you will only run Linux containers for this project.
- **Install per-user / Desktop shortcut:** Leave as default (either is totally fine).

*(Note: After installation finishes, Docker may ask you to restart your PC once. After that, open Docker Desktop once so the engine is running, and you'll be ready to start **Session `1A`** in a fresh chat!)*

## User *(2026-12-22T19:19:22Z)*

Docker Desktop requires the "Virtual Machine Platform" Windows feature, which is not enabled on this machine. this is option on bios right?

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:19:22Z)*

**No, that one is a Windows feature** (much easier than BIOS!). You can turn it on right inside Windows:

### Step 1: Enable it in Windows
Open **PowerShell as Administrator** (Start → type `PowerShell` → right-click → **Run as administrator**) and run:
```powershell
wsl --install --no-distribution
```
*(Or via the GUI: Start → search **"Turn Windows features on or off"** → check **Virtual Machine Platform** and **Windows Subsystem for Linux** → click **OK**.)*

Then **restart your PC**, and run the Docker Desktop installer again.

---

### Step 2: Check if you even need BIOS (takes 5 seconds)
Open **Task Manager** (`Ctrl + Shift + Esc`) → **Performance** tab → **CPU** → look at the bottom-right for **Virtualization**:
- If it says **Enabled**: You **don't** need to touch BIOS at all.
- If it says **Disabled**: Then yes, you'll also need to enable **Intel VT-x** (Intel CPU) or **SVM Mode** (AMD CPU) in BIOS when you restart.

## User *(2026-12-22T19:20:35Z)*

virtualization is enabled. but got this docker error on install:
Docker Desktop requires the "Virtual Machine Platform" Windows feature, which is not enabled on this machine.

A per-user installation cannot enable it, because that requires administrator privileges. To continue, either:

• run "wsl --install" in an administrative PowerShell, restart your computer, and re-run this installer; or
• re-run this installer and choose "All-users installation", which enables the feature for you.

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:20:35Z)*

Awesome — since Virtualization is already enabled, you don't need BIOS at all.

The easiest fix is Docker's second option:
1. Close the error and **re-run the Docker Desktop installer**.
2. Choose **"All-users installation"** (keep **WSL 2** checked and **Allow Windows Containers** unchecked).
3. Click Yes on the Windows Administrator prompt — Docker will turn on "Virtual Machine Platform" for you automatically.
4. **Restart your PC** when it finishes, then open Docker Desktop once to confirm it starts cleanly.

## User *(2026-12-22T19:32:02Z)*

okay, can you check the reqs, php and docker should be installed and working now.

> *Tools used: `run_command` (×2)*

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:32:27Z)*

Here's your full environment check:

| Tool | Status | Version / Details |
|---|---|---|
| **Node.js & npm** | ✅ Ready | Node `v24.15.0`, npm `11.12.1` |
| **PHP** | ✅ Ready | `PHP 8.5.14` (via Herd) |
| **PHP Postgres extensions** | ✅ Ready | `pdo_pgsql` and `pgsql` both enabled |
| **Composer** | ✅ Ready | `2.11.4` |
| **Docker & Docker Compose** | ✅ Ready | Docker `29.10.2`, Compose `v5.8.1` |
| **Git CLI** | ⚠️ Not in `PATH` | You have GitHub Desktop — totally fine if you commit there, or run `winget install Git.Git` if you also want `git` in the terminal |

### Two tiny things before you start Session `1A`:
1. **Optional (recommended) — match PHP 8.3:** Your spec targets **PHP 8.3** for the Render `Dockerfile`, and Herd currently defaulted to **PHP 8.5**. In the Laravel Herd app → **PHP** tab, you can install and switch the active version to **8.3** so local PHP and Docker match 1-to-1.
2. **Make sure Docker Desktop is open** (green/running in the system tray) so `docker compose up -d` works when Session `1A` runs.

Other than that, you are **ready to open a fresh chat and kick off Session `1A`**!

## User *(2026-12-22T19:34:02Z)*

installed 8.3 on herd, but not sure how to switch it to active and set in on docker.

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:34:02Z)*

### 1. Switch Herd to PHP 8.3
The fastest way is to run this in PowerShell:
```powershell
herd use 8.3
php -v
```
*(Or in the Herd app: click the **Herd icon in your system tray** → **PHP** → select **8.3**, or set the default PHP version under Herd's **General** tab.)*

### 2. Setting it in Docker — Nothing to do! ✅
You **don't** set PHP versions inside Docker Desktop. Docker containers bring their own PHP version automatically from the `Dockerfile` that gets created in Session `2A` (`FROM php:8.3-...`).

All Docker Desktop needs right now is to be **open and running** in the background — once `php -v` shows `8.3.x`, you're 100% ready to open a fresh chat and start **Session `1A`**!

## User *(2026-12-22T19:34:52Z)*

okay, php switched. github will be used on desktop github

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:34:52Z)*

You're 100% set up! 🎉

Everything is in place (Node `v24`, PHP `8.3` + `pdo_pgsql`, Composer, Docker Desktop, and GitHub Desktop for commits).

### Your next step:
1. Open a **new chat** (select **Orchestrator (Gemini 4 Neon)**).
2. Paste this kickoff prompt to start **Session `1A`**:
   ```text
   Execute Session 1A from marketplace_project_docs/IMPLEMENTATION_PLAN.md.
   1. Read ONLY marketplace_project_docs/AI_WORKLOG.md and the Docs listed for Session 1A (plus relevant existing code files before editing).
   2. Implement ONLY this session's scope; do not alter unrelated files or expand scope.
   3. Run every Verification command and report actual output honestly.
   4. Update marketplace_project_docs/AI_WORKLOG.md with changed files, decisions/deviations, test results, and next session.
   ```
3. Once Session `1A` finishes and passes verification, commit in **GitHub Desktop**, export the chat to `/ai-logs/1A.md`, and repeat for `1B`.

Good luck with the build!

## User *(2026-12-22T19:35:35Z)*

also, what settings to change on antigravity so i dont get asked to confirm everysingle powershell input etc.

> *Tools used: `read_file`*

## User *(2026-12-22T19:36:28Z)*

also, what settings to change on antigravity app so during execusion i wont get asked to manually confirm every single powershell agent input.

> *Tools used: `read_file` (×2), `search_web`*

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:36:38Z)*

In the **Antigravity App**, open **Settings** (bottom of the left sidebar) — you can change this either globally or **per-project** (so it only applies to this repo):

### 1. Pick your Execution Policy (`Tool Execution Policy` / `Auto-Execution Policy`)
- **Recommended (safe + minimal prompts):** Set it to **Auto** (or **Proceed in Sandbox**). Safe, reversible commands run automatically, and it only pauses for risky or irreversible actions.
- **Zero prompts at all:** Set it to **Always Proceed / Turbo**. This runs all terminal commands without asking for confirmation (best used per-project, since you're committing after every session anyway).

### 2. Tip for PHP (Herd) & Docker on Windows
Because your **Herd PHP/Composer** (`C:\Users\Duona\.config\herd\bin`) and **Docker** configs sit in your user folder outside the workspace, the Windows terminal sandbox blocks them and the agent has to run them outside the sandbox.

If you stay on **Auto** or **Request Review** instead of **Always Proceed**:
- Add `php`, `composer`, `docker`, and `npm` to your **Command Allowlist** in **Settings → Permissions** (or click **"Always allow"** the first time a prompt pops up for each — Antigravity remembers them by command prefix so it won't keep asking).

That way the agent can run migrations, `php artisan test`, `docker compose`, and `npm run build` smoothly without interrupting you every few seconds!

## User *(2026-12-22T19:40:09Z)*

only part in settings i see is permission tab, where i can set permission preset to auto.
also not sure how to add php, composer, docker, and npm to command allowlist. i dont see always allow option.

this is the permission tab in settings:
Permissions
Control what the agent can access and run without asking for approval.
Global Permissions
Configure global allowed and denied resource permissions. [Learn more](https://antigravity.google/docs/permissions).
Permission preset
Controls the actions the agent can take.
Tool permissions
Modify permissions for file, terminal, and MCP tools.
Network access rules
Configure allowed and denied URLs for reading.

> *Tools used: `search_web`*

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:40:17Z)*

You're in the exact right place! Here's what to do on that screen:

1. **Set `Permission preset` to `Auto`**
   - That alone handles 95% of it: **Auto** automatically runs safe, reversible commands both inside *and* outside the sandbox without asking you, while still pausing for risky or destructive actions.
2. **Optional — `Tool permissions`**
   - You probably won't even need to touch this once **Auto** is on.
   - If you *do* want to pre-allow specific commands, click **Tool permissions** → add allow rules for terminal commands (`command(php)`, `command(composer)`, `command(docker)`, `command(npm)`).
3. **Where "Always allow" shows up**
   - That option isn't in Settings — it appears directly on the **approval popup in the chat** whenever a command pauses to ask you. Clicking it once saves that command to your **Tool permissions** automatically.

Setting **Permission preset → Auto** is all you need to get started smoothly!

## User *(2026-12-22T19:41:05Z)*

okay i just set it to auto. for now wont touch other parts

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:41:05Z)*

Perfect — **Auto** is the ideal sweet spot. You're completely ready to open a fresh chat and kick off **Session `1A`**! Good luck!

## User *(2026-12-22T19:45:09Z)*

okay before i run, i see in implementation plan only shows recommended model gemini 4 neon and no parameters high etc. so i dont know what to choose where.

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:45:09Z)*

That's actually why there's no parameter listed on most of them — **Orchestrator** doesn't have a Low/Medium/High toggle!

Here's the exact mapping for the model picker in Antigravity:

- **When the plan says `Orchestrator (Gemini 4 Neon)`** *(Sessions `1A`–`3B`, `4B`, `5A`)*:
  - Pick **`Orchestrator (Neon)`** — it has no thinking-level toggle to worry about (it automatically pairs Neon for planning with a fast model for execution).
  - *(If you prefer using standalone Neon instead of Orchestrator, **`Gemini 4 Neon (Medium)`** is the equivalent sweet spot.)*
- **When the plan says `Gemini 4 Neon (High)`** *(Session `4A` — Checkout & Key Allocation)*:
  - Pick **`Gemini 4 Neon`** with thinking level **`High`**.
- **When the plan says `Gemini 4 Hydrogen`** *(Sessions `5B` & `6` — UI Polish & Final QA)*:
  - Pick **`Gemini 4 Hydrogen`** with thinking level **`Medium`** (the default).

So for **Session `1A`**, just select **`Orchestrator (Neon)`** and you're good to go!

## User *(2026-12-22T19:46:29Z)*

so orchestrator and executor both on gemini neon both on mediums.

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:46:29Z)*

You have two great options there:

- **Recommended (best speed & quota balance):**
  - **Orchestrator:** `Gemini 4 Neon (Medium)`
  - **Executor:** `Gemini 4 Hydrogen (Medium)`
- **Maximum accuracy (uses more Neon quota):**
  - **Orchestrator:** `Gemini 4 Neon (Medium)`
  - **Executor:** `Gemini 4 Neon (Medium)`

Both will work great — **`Neon (Medium)` + `Hydrogen (Medium)`** is the standard Orchestrator setup and saves your Neon quota for the trickier sessions (like **Session `4A`**, where bumping to **`Neon (High)`** is worth it).

## User *(2026-12-22T19:47:29Z)*

okay so do a quick write up here on each section and what should be used in each section

## Assistant — `gemini-4-neon-medium` *(2026-12-22T19:47:29Z)*

Here's your quick cheat sheet for every session in [IMPLEMENTATION_PLAN.md](file:///c:/Users/Duona/Documents/GitHub/Eneba-Intern-Assignment-2027/marketplace_project_docs/IMPLEMENTATION_PLAN.md):

| Session | What it builds | Orchestrator | Executor | Why |
|---|---|---|---|---|
| **`1A`** | Repo, Docker Postgres, Laravel & migrations | `Neon (Medium)` | `Hydrogen (Medium)` | Clean setup + schema constraints; Neon plans, Hydrogen scaffolds fast. |
| **`1B`** | Auth API (`/register`, `/login`, etc.) + tests | `Neon (Medium)` | `Hydrogen (Medium)` | Standard Laravel Sanctum auth + PHPUnit feature tests. |
| **`1C`** | React scaffold + Login/Register UI | `Neon (Medium)` | `Hydrogen (Medium)` | Boilerplate Vite/Tailwind/Zustand setup + auth forms. |
| **`2A`** | Dockerfile, seeders, Neon/Render/Vercel deploy | `Neon (Medium)` | `Hydrogen (Medium)` | Needs careful idempotent seeding & deploy config. |
| **`2B`** | Catalogue & typo-tolerant Search API + tests | `Neon (Medium)` | `Hydrogen (Medium)` | Postgres `pg_trgm` query + filtering/sorting logic. |
| **`2C`** | Eneba theme tokens, shared UI, Store & Product pages | `Neon (Medium)` | `Hydrogen (Medium)` | Lots of UI components; Hydrogen builds fast while Neon checks `STYLE_GUIDE.md`. |
| **`3A`** | Homepage API + Homepage UI | `Neon (Medium)` | `Hydrogen (Medium)` | 4 small endpoints + block rendering components. |
| **`3B`** | Cart preview API + Cart store & `/cart` page | `Neon (Medium)` | `Hydrogen (Medium)` | Straightforward API + `localStorage` cart state. |
| **`4A`** | **Checkout backend & key allocation (High Risk)** | **`Neon (High)`** | **`Neon (Medium)`** | Hardest logic in the project (locks, idempotency, transactions, concurrency tests). Worth extra Neon here. |
| **`4B`** | Checkout UI (fake card form, `402`/`409` handling) | `Neon (Medium)` | `Hydrogen (Medium)` | Standard React form + error state handling. |
| **`5A`** | Orders API + Orders UI (`KeyBox`, `404` ownership) | `Neon (Medium)` | `Hydrogen (Medium)` | Clean CRUD + ownership security tests. |
| **`5B`** | Loading/error/empty states, mobile `360px` & polish | `Hydrogen (Medium)` | `Hydrogen (Medium)` | Mechanical CSS/UI polish against `/Screenshots`. *(Switch Orchestrator to `Neon (Medium)` only if a tricky bug pops up.)* |
| **`6`** | Final production QA, `README.md` & `/ai-logs` check | `Hydrogen (Medium)` | `Hydrogen (Medium)` | Checklist verification & writing docs. *(Switch to `Neon (Medium)` only if fixing a production bug.)* |

**TL;DR rule of thumb:**
- **Default (`1A`–`3B`, `4B`, `5A`):** Orchestrator = `Neon (Medium)` + Executor = `Hydrogen (Medium)`
- **Session `4A` only (Checkout):** Orchestrator = `Neon (High)` + Executor = `Neon (Medium)`
- **Final polish (`5B`, `6`):** Both `Hydrogen (Medium)`

## User *(2026-12-22T21:43:12Z)*

quick question on docker, it created a compose stack on my pc running locally i think. will the page work if my pc is offline? or is this just for implementation?

## Assistant — `gemini-4-neon-medium` *(2026-12-22T21:43:12Z)*

**Yes — the local Docker stack is strictly for local development and testing on your PC.**

In **Session `2A`**, everything gets deployed to cloud hosting:
- **PostgreSQL database** → **Neon**
- **Laravel backend** → **Render**
- **React frontend** → **Vercel**

Once deployed, your public website runs 100% in the cloud — **it will stay online and work even when your PC is completely shut down** (or Docker Desktop is closed).

*(Tip: When you're done coding for the day, you can stop the local stack in Docker Desktop or run `docker compose down` so it doesn't sit in RAM, and start it back up with `docker compose up -d` whenever you want to develop or run tests locally.)*
