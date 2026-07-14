<div align="center">

# 🛒 Facebook Marketplace MCP

Search **Facebook Marketplace** directly from Claude (Claude Code or Claude Desktop).
No browser: it reuses your Facebook session already signed in on Chrome.

**English** · [Español](README.md) · [Português](README.pt.md)

<br/>

[![Install on Claude Desktop](https://img.shields.io/badge/⬇%20Install%20on-Claude%20Desktop-D97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://github.com/fjvalencian/marketplace-mcp/releases/latest/download/facebook-marketplace-mcp.mcpb)
[![Add to Claude Code](https://img.shields.io/badge/+%20Add%20to-Claude%20Code-2D2A26?style=for-the-badge&logo=anthropic&logoColor=white)](#-install-on-claude-code)

</div>

---

## ⚠️ Read this before installing (transparency and safety)

This project is open source and we want to be **100% transparent** about what it does:

- 🍪 **It reads your Facebook session cookies from Chrome.** To act as you toward Facebook, the server copies Chrome's cookie database and **decrypts it using the key stored in the macOS Keychain**. The first time, macOS will ask for your password to authorize that access. The cookies are used only on your machine, to talk to `facebook.com`; **they are not sent to any third party**.
- 📜 **Automating Facebook violates its Terms of Service.** Facebook may ask for CAPTCHAs, throttle, or **ban the account** you use.
- 🧑‍🔧 **Strong recommendation: use a secondary Facebook account, NOT your main one.** Create a separate account (ideally in a **different Chrome profile**) and sign in there just for this. That way, if Facebook flags or bans the account, you don't lose your personal account. Point to that profile with the `CHROME_PROFILE` variable (see below).
- 🐢 **Responsible use.** The server self-limits to a few requests per minute to avoid drawing attention. Don't raise that limit aggressively.
- 🔍 **Read-only.** It searches and reads listings; it does not post, message, or modify anything in your account.

By using this software you accept these risks at your own responsibility.

---

## 🧠 How does it work? (in plain terms)

1. **Takes your session:** copies the Facebook cookies from Chrome and decrypts them with the macOS Keychain key.
2. **Gets the tokens:** opens `facebook.com/marketplace/` (like a normal page) and extracts the security tokens (`fb_dtsg`, `lsd`, etc.) that Facebook requires.
3. **Speaks Facebook's protocol:** makes the same `POST /api/graphql/` calls that the Facebook website makes, using query identifiers (`doc_id`) and your session.
4. **Returns clean results:** title, price, location, seller, date, photo, and link for each listing.

It's the same idea as [pypush](https://github.com/JJTech0130/pypush) for iMessage: direct protocol, no browser at runtime.

---

## ✅ Requirements

- **macOS** (cookie extraction uses the Apple Keychain).
- **Google Chrome** with a Facebook session **signed in** (ideally a secondary account).
- For the manual method: **Node.js 20 or higher** (`node --version`). Install it from [nodejs.org](https://nodejs.org/) or with `brew install node`. _(The Claude Desktop `.mcpb` extension does not require you to install Node.)_

---

## ⚡ Quick install

### 🖥️ Claude Desktop — one click

1. **[⬇ Download the `.mcpb` extension](https://github.com/fjvalencian/marketplace-mcp/releases/latest/download/facebook-marketplace-mcp.mcpb)** (button above).
2. **Double-click** the downloaded file (or drag it into Claude Desktop → ☰ menu → **Settings → Extensions**).
3. Review the details and click **Install**. If you want, adjust the Chrome profile and the request limit.
4. Done! Ask Claude to search for something on Marketplace.

> The prebuilt extension is for **macOS with Apple Silicon (M1/M2/M3…)**. If you have an Intel Mac, use the [manual method](#-install-on-claude-code) (`npm run build` recompiles the binary for your machine).

### 💻 Claude Code — one command

```bash
git clone https://github.com/fjvalencian/marketplace-mcp.git && cd marketplace-mcp && npm install && npm run build
claude mcp add facebook-marketplace --scope user -- node "$(pwd)/dist/index.js"
```

Step-by-step details below. 👇

---

## 🐣 Step-by-step "for dummies" guide

> Follow this exactly, line by line. You don't need to know how to code.

### 1) Open the Terminal
In Spotlight (⌘ + Space) type **"Terminal"** and open it.

### 2) Download the project
Copy and paste these commands, one at a time, pressing Enter after each one:

```bash
git clone https://github.com/fjvalencian/marketplace-mcp.git
cd marketplace-mcp
npm install
npm run build
```

If everything went well, a `dist/` folder was created with the compiled server.

### 3) Find the full path of the project
Run `pwd` and copy what appears (for example `/Users/yourname/marketplace-mcp`). The path to the server will be that **+ `/dist/index.js`**.

### 4) Sign in to Facebook (secondary account) on Chrome
Open **Google Chrome** and sign in to the Facebook account you'll use. Leave the session open.

### 5) Connect it to Claude
Follow **[Install on Claude Code](#-install-on-claude-code)** or **[Install on Claude Desktop](#-install-on-claude-desktop)**. Restart the app afterward.

### 6) Try it
Tell Claude: *"Search for a BMW E30 in Santiago, Chile, between 2 and 8 million, sorted by price."*

The **first time**, macOS will show a window asking for your password to access the Keychain ("Chrome Safe Storage"). Type it and click **Always Allow**. Done!

---

## 💻 Install on Claude Code

Run this, replacing the path with yours (step 3):

```bash
claude mcp add facebook-marketplace --scope user -- node /FULL/PATH/marketplace-mcp/dist/index.js
```

Verify it connected:

```bash
claude mcp list
```

It should show `facebook-marketplace ... ✔ Connected`. Restart Claude Code so the tools become available.

---

## 🖥️ Install on Claude Desktop

### Option A — `.mcpb` extension (recommended, one click)
See [Quick install](#️-claude-desktop--one-click) above.

### Option B — Manual configuration
1. Open (or create) the Claude Desktop config file on macOS:

   ```bash
   open -e ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```

2. Add the `"facebook-marketplace"` block (replace the **path** with yours from step 3):

   ```json
   {
     "mcpServers": {
       "facebook-marketplace": {
         "command": "node",
         "args": ["/FULL/PATH/marketplace-mcp/dist/index.js"],
         "env": { "CHROME_PROFILE": "Default" }
       }
     }
   }
   ```

3. Save and **quit and reopen Claude Desktop** completely.

---

## 🔁 Routines and quick searches

Want a "button" that opens Claude Desktop and fires off a search instantly? Use the `claude://` links. When you click, Claude Desktop opens with the message already written (you need the extension installed).

> 📌 Replace the prompt with whatever you're looking for. Ready-made examples (click):

- 🚗 [Search BMW E30 in Santiago (2–8M, by price)](claude://claude.ai/new?q=Search%20for%20a%20BMW%20E30%20in%20Santiago%2C%20Chile%20between%202%2C000%2C000%20and%208%2C000%2C000%20CLP%2C%20sorted%20by%20price%2C%20using%20facebook-marketplace)
- 🚙 [Search Golf GTI in Providencia (last 7 days)](claude://claude.ai/new?q=Search%20for%20a%20Volkswagen%20Golf%20GTI%20in%20Providencia%2C%20Chile%2C%20listed%20in%20the%20last%207%20days%2C%20using%20facebook-marketplace)

To build your own button, assemble a link like this (URL-encode the text):

```
claude://claude.ai/new?q=YOUR_SEARCH_HERE
```

### Turn it into a recurring routine (that runs on its own)

There is no link that **creates** the routine automatically, but setting it up takes 30 seconds:

1. In **Claude Desktop** open the sidebar → **Routines** → **New routine**.
2. Paste a prompt like: *"Check facebook-marketplace for new BMW E30s in Santiago under 8 million and summarize them."*
3. Choose the frequency (daily, weekly…) and save.

> 💡 Alternative within the MCP itself: use `monitor_search` to save a search and `check_monitors` to see only what's new since last time. Perfect to pair with a routine.

---

## 🛠️ Available tools

### `search_listings`
Search listings by text, location, and filters.

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `query` | string | yes | Text to search (e.g. `"BMW E30"`) |
| `latitude` | number | yes | Latitude of the search center |
| `longitude` | number | yes | Longitude of the search center |
| `radius_km` | number | no | Radius in km (default: 50) |
| `min_price` | number | no | Minimum price, in the currency's units (pesos/dollars) |
| `max_price` | number | no | Maximum price, in the currency's units (pesos/dollars) |
| `condition` | string[] | no | Condition: `new`, `used_like_new`, `used_good`, `used_fair` |
| `days_since_listed` | number | no | Only listings from the last N days |
| `sort_by` | string | no | `best_match` (default), `price_asc`, `price_desc`, `date_desc` |
| `category` | string | no | Category ID |
| `cursor` | string | no | Cursor to fetch the next page (pagination) |
| `limit` | number | no | Max number of results (default: 20) |

> 💰 **About prices:** write `min_price`/`max_price` in the normal unit of the currency (e.g. `2000000` for 2 million pesos). The server does the conversion Facebook expects internally. Many sellers set fake prices ($0, $123, $12,345,678); those are flagged with **⚠️ questionable price**.

### `get_listing`
Returns data for a listing by its `listing_id`. Note: Facebook does not expose a listing's full description over the API without a browser, so this tool may return just the direct link to open it. Search already provides title, price, location, seller, and photo.

### `search_location`
Converts a city/town name into coordinates to use with `search_listings`. Parameter: `query` (e.g. `"Santiago, Chile"`, `"Providencia"`).

### Monitors (search tracking)
- `monitor_search` — saves a search as a monitor.
- `check_monitors` — checks whether there are new listings since last time.
- `list_monitors` — lists saved monitors.
- `delete_monitor` — deletes a monitor.

---

## 💬 Usage examples (natural language in Claude)

- *"Search for a BMW E30 in Santiago, Chile, between 2 and 8 million, sorted by price."*
- *"Show me Golf GTIs in Providencia listed in the last 7 days."*
- *"Create a monitor called 'e30' for BMW E30 in Santiago and let me know about new ones."*
- *"Give me the details of the listing with id 1726115965212924."*

---

## ⚙️ Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `CHROME_PROFILE` | `Default` | Name of the Chrome profile folder the cookies are read from |
| `FB_MAX_RPM` | `3` | Max requests per minute (raise with care; more = more risk) |

### Chrome profiles
If your secondary account is in a different Chrome profile, set its folder in `CHROME_PROFILE`. Profiles are stored in `~/Library/Application Support/Google/Chrome/`. The first one is `Default`; the next ones are `Profile 1`, `Profile 2`, etc.

---

## 📦 Build your own `.mcpb` extension

If you modify the code or use an Intel Mac, rebuild the bundle:

```bash
npm install
npm run build
npm prune --omit=dev          # keep only production dependencies (lightweight bundle)
npx @anthropic-ai/mcpb pack   # generates facebook-marketplace-mcp.mcpb
npm install                   # restores dependencies for future builds
```

Then install the `.mcpb` in Claude Desktop by double-clicking it.

---

## 🔄 When Facebook changes its `doc_id`s

Facebook rotates its query identifiers (`doc_id`) on each deploy. If searches suddenly stop working, recapture them:

```bash
npm install -D playwright
npx playwright install chromium
npm run capture-queries
```

This opens a browser, navigates Marketplace, and captures the current IDs. Update the values in `src/facebook/queries.ts` and recompile with `npm run build`.

---

## 🚫 Limitations

- **macOS only** (because of the Keychain decryption).
- Requires **Chrome with an active Facebook session**.
- **Fragile:** the `doc_id`s change when Facebook updates its site.
- **Rate-limited:** aggressive use may trigger CAPTCHAs or bans.
- **Read-only:** it does not message or post.

---

## ✨ Features

Server capabilities, all verified with real searches:

- **🔄 Automatic session retry.** If the session expires (401/403 or a rotated token), the server reinitializes and retries the search transparently.
- **💰 Configurable price filter.** The price conversion factor is explicit and verified for Chilean pesos (`price_scale`, default 100).
- **📄 Pagination.** `search_listings` accepts a `cursor` and returns the next page's cursor.
- **🔎 Filters and sorting.** `condition`, `days_since_listed`, and `sort_by` (by price or date).
- **🧾 Rich results.** Includes listing date, photo, `id` to use with `get_listing`, and flags clearly fake prices with ⚠️.
- **🚦 Configurable rate limit** via `FB_MAX_RPM`.
- **🛡️ Clear error handling.** Distinguishes "expired session" from other errors instead of failing silently.

---

## 📄 License

Educational and personal use. Respect Facebook's Terms of Service and applicable laws. The authors and contributors are not responsible for misuse or account bans.
