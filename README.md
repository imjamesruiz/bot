# Retail Restock & Price Intelligence Platform

Real-time inventory monitoring for Pokémon TCG products across Target, Walmart, Pokémon Center, and GameStop. Sends Discord alerts within seconds of stock or price changes, and exposes a live web dashboard.

```
┌──────────────────────────────────────────────────────┐
│  📦 Inventory Monitor          [Overview][Products][Alerts] │
├──────────────────────────────────────────────────────┤
│  42           7           2m ago       4h 12m        │
│  Products   Alerts      Last Poll      Uptime         │
│                                                       │
│  Recent Alerts                                        │
│  🟢 RESTOCK   Target    Booster Bundle   $26.99  3m   │
│  💰 PRICE     GameStop  Elite ETB  $49→$44       5m   │
│  🔴 OUT       Walmart   Scarlet ETB               1h  │
└──────────────────────────────────────────────────────┘
```

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20 + TypeScript |
| Discord Bot | Discord.js v14 |
| Database | Azure Cosmos DB (NoSQL) |
| Dashboard | React 18 + Vite |
| Deployment | Azure Container Apps |
| CI/CD | GitHub Actions |

---

## Step 1 — Discord Bot Setup

### 1.1 Create the application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** → name it `Inventory Monitor` → Create
3. On the left sidebar, click **Bot**
4. Click **Add Bot** → Yes, do it
5. Under **Token**, click **Reset Token** → copy it → this is `DISCORD_BOT_TOKEN`
6. Copy **Application ID** from the **General Information** tab → this is `DISCORD_CLIENT_ID`
7. Disable **Public Bot** (keeps your bot private to your server)

### 1.2 Invite the bot to your server

1. Go to **OAuth2** → **URL Generator** on the left sidebar
2. Under **Scopes**, check: `bot` and `applications.commands`
3. Under **Bot Permissions**, check:
   - Send Messages
   - Embed Links
   - Use Application Commands
4. Copy the generated URL at the bottom → open it in your browser
5. Select your server from the dropdown → click **Authorize**

### 1.3 Get your server and channel IDs

First, enable Developer Mode in Discord:
> User Settings → App Settings → Advanced → **Developer Mode** → ON

Then:
- **Guild ID**: Right-click your server name → **Copy Server ID** → `DISCORD_GUILD_ID`
- **Alert Channel ID**: Right-click the channel where alerts should go → **Copy Channel ID** → `DISCORD_ALERT_CHANNEL_ID`

### 1.4 Create a webhook (recommended for alerts)

1. Open the alert channel → **Edit Channel** (gear icon)
2. **Integrations** → **Create Webhook**
3. Name it `Inventory Monitor` → click **Copy Webhook URL** → `DISCORD_WEBHOOK_URL`

> **Why webhooks?** Webhooks deliver alerts even if the bot lacks a specific permission, and they look cleaner. If you skip this, alerts go through the bot using `DISCORD_ALERT_CHANNEL_ID`.

---

## Step 2 — Azure Cosmos DB Setup

### 2.1 Create a Cosmos DB account

1. Go to [portal.azure.com](https://portal.azure.com) → **Create a resource**
2. Search for **Azure Cosmos DB** → Create
3. Select **Azure Cosmos DB for NoSQL** → Create
4. Fill in:
   - **Subscription**: your subscription
   - **Resource group**: `inventory-monitor-rg` (create new)
   - **Account name**: `inventory-monitor-db` (must be globally unique)
   - **Location**: East US (or nearest to you)
   - **Capacity mode**: **Serverless** ← cheapest for development
5. Click **Review + Create** → **Create** → wait ~3 minutes

### 2.2 Get your credentials

1. Open the newly created Cosmos DB account
2. On the left sidebar, click **Keys**
3. Copy **URI** → `COSMOS_DB_ENDPOINT`
4. Copy **PRIMARY KEY** → `COSMOS_DB_KEY`

> The app automatically creates the database (`inventory-monitor`) and all 5 containers on first startup. You don't need to create anything manually.

---

## Step 3 — Local Development Setup

### 3.1 Clone and configure

```bash
git clone <your-repo-url>
cd bot

cp .env.example .env
```

Edit `.env` with your values from Steps 1 and 2:

```env
# Discord
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_application_id
DISCORD_GUILD_ID=your_server_id
DISCORD_ALERT_CHANNEL_ID=your_channel_id
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...   # optional but recommended

# Azure Cosmos DB
COSMOS_DB_ENDPOINT=https://your-account.documents.azure.com:443/
COSMOS_DB_KEY=your_primary_key_here
COSMOS_DB_DATABASE_NAME=inventory-monitor

# Retailer API Keys
WALMART_API_KEY=   # leave blank until you get one

# App Config
POLL_INTERVAL_SECONDS=60
PORT=3000
NODE_ENV=development
```

### 3.2 Install and run the backend

```bash
npm install
npm run dev
```

You should see:
```json
{"level":"info","event":"DB_INIT_COMPLETE","timestamp":"..."}
{"level":"info","event":"DISCORD_BOT_READY","tag":"Inventory Monitor#1234","timestamp":"..."}
{"level":"info","event":"DISCORD_COMMANDS_REGISTERED","timestamp":"..."}
{"level":"info","event":"SCHEDULER_STARTED","intervalSeconds":60,"timestamp":"..."}
{"level":"info","event":"SERVER_STARTED","port":3000,"timestamp":"..."}
```

### 3.3 Run the dashboard (separate terminal)

```bash
cd dashboard
npm install
npm run dev
```

Dashboard runs at **http://localhost:5173** — it proxies all `/api` and `/health` calls to the backend on port 3000.

---

## Step 4 — Add Your First Products

Products are added by running the seed script. Edit `scripts/seedProducts.ts` first to put in real product IDs:

| Retailer | ID format | How to find it |
|---|---|---|
| **Target** | TCIN (numeric, e.g. `82870888`) | Last part of the URL: `target.com/p/-/A-82870888` |
| **Walmart** | Item ID (numeric) | URL: `walmart.com/ip/product-name/123456789` → `123456789` |
| **Pokémon Center** | Handle (slug) | URL: `pokemoncenter.com/product/scarlet-violet-booster-bundle` → `scarlet-violet-booster-bundle` |
| **GameStop** | SKU (numeric) | URL: `gamestop.com/products/name/228517.html` → `228517` |

Then run:

```bash
npm run seed
```

You should see:
```
✅ Seeded: Pokémon TCG Scarlet & Violet Booster Bundle
✅ Seeded: Pokémon TCG Scarlet & Violet 151 Ultra Premium Collection
Done — 2 products seeded into "inventory-monitor"
```

Within 60 seconds the poller will check them and save the first snapshots. Refresh the dashboard to see them appear.

### Alternative: Add products via Azure Portal

1. Go to your Cosmos DB account → **Data Explorer**
2. Open `inventory-monitor` → `products` → **New Item**
3. Paste this JSON and click **Save**:

```json
{
  "id": "target-82870888",
  "retailer": "TARGET",
  "retailerProductId": "82870888",
  "name": "Pokémon TCG Scarlet & Violet Booster Bundle",
  "url": "https://www.target.com/p/-/A-82870888",
  "category": "pokemon-tcg",
  "active": true,
  "createdAt": "2026-06-17T00:00:00Z",
  "updatedAt": "2026-06-17T00:00:00Z"
}
```

---

## Step 5 — Discord Commands

Once the bot is running and has products, test these in your server:

| Command | What it does |
|---|---|
| `/status` | Shows uptime, product count, last poll time |
| `/products` | Lists all tracked products with current stock status |
| `/subscribe product_id:target-82870888` | Subscribe to alerts for that product |
| `/unsubscribe product_id:target-82870888` | Remove subscription |
| `/latest` | Show the 10 most recent alerts |

---

## Step 6 — Azure Deployment

### 6.1 Install the Azure CLI

```bash
brew install azure-cli   # macOS
az login
```

### 6.2 Create Azure resources

Run these commands in order:

```bash
RESOURCE_GROUP=inventory-monitor-rg
LOCATION=eastus
ACR_NAME=inventorymonitorcr          # must be globally unique, lowercase, no hyphens
APP_NAME=inventory-monitor-app
ENV_NAME=inventory-monitor-env

# Resource group
az group create --name $RESOURCE_GROUP --location $LOCATION

# Container Registry
az acr create \
  --resource-group $RESOURCE_GROUP \
  --name $ACR_NAME \
  --sku Basic \
  --admin-enabled true

# Container Apps Environment
az containerapp env create \
  --name $ENV_NAME \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION

# Container App (placeholder image — CI/CD will replace it)
az containerapp create \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --environment $ENV_NAME \
  --image mcr.microsoft.com/azuredocs/containerapps-helloworld:latest \
  --target-port 3000 \
  --ingress external \
  --min-replicas 1 \
  --max-replicas 1
```

### 6.3 Set environment variables on the Container App

```bash
az containerapp update \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --set-env-vars \
    NODE_ENV=production \
    PORT=3000 \
    POLL_INTERVAL_SECONDS=60 \
    DISCORD_BOT_TOKEN=secretref:discord-bot-token \
    DISCORD_CLIENT_ID=your_client_id \
    DISCORD_GUILD_ID=your_guild_id \
    DISCORD_ALERT_CHANNEL_ID=your_channel_id \
    DISCORD_WEBHOOK_URL=your_webhook_url \
    COSMOS_DB_ENDPOINT=your_cosmos_endpoint \
    COSMOS_DB_KEY=secretref:cosmos-key \
    COSMOS_DB_DATABASE_NAME=inventory-monitor
```

For secrets (tokens/keys), use Container App secrets:
```bash
az containerapp secret set \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --secrets \
    discord-bot-token=your_actual_token \
    cosmos-key=your_actual_cosmos_key
```

### 6.4 Create a service principal for GitHub Actions

```bash
SUBSCRIPTION_ID=$(az account show --query id -o tsv)

az ad sp create-for-rbac \
  --name inventory-monitor-gh-actions \
  --role contributor \
  --scopes /subscriptions/$SUBSCRIPTION_ID/resourceGroups/$RESOURCE_GROUP \
  --sdk-auth
```

Copy the entire JSON output — you'll need it as `AZURE_CREDENTIALS`.

### 6.5 Get your Container App FQDN

```bash
az containerapp show \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --query properties.configuration.ingress.fqdn \
  -o tsv
```

### 6.6 Add GitHub Secrets

Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

Add all of these:

| Secret name | Value |
|---|---|
| `AZURE_CREDENTIALS` | Full JSON from step 6.4 |
| `ACR_NAME` | e.g. `inventorymonitorcr` |
| `ACR_LOGIN_SERVER` | e.g. `inventorymonitorcr.azurecr.io` |
| `CONTAINER_APP_NAME` | `inventory-monitor-app` |
| `RESOURCE_GROUP` | `inventory-monitor-rg` |
| `CONTAINER_APP_FQDN` | value from step 6.5 |

### 6.7 Deploy

Push to `main`:

```bash
git add .
git commit -m "initial deployment"
git push origin main
```

GitHub Actions will: install → lint → typecheck → test → build → build Docker image → push to ACR → deploy to Container Apps → health check.

Watch the progress under **Actions** in your repo. First deploy takes ~3 minutes.

---

## API Reference

The backend exposes these endpoints (same port as the app):

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | System health, uptime, last poll time |
| `GET` | `/api/products` | All active products with latest snapshot |
| `GET` | `/api/alerts?limit=N` | Recent alerts (default 50, max 200) |

In production, `GET /` serves the React dashboard.

---

## Retailer Notes

| Retailer | API | Key Required |
|---|---|---|
| **Target** | Public Redsky API | No |
| **Walmart** | [Affiliate API](https://developer.walmart.com/) | Yes — set `WALMART_API_KEY` |
| **Pokémon Center** | Shopify JSON endpoint | No |
| **GameStop** | Unofficial internal API | No — but may break on site changes |

---

## Running Tests

```bash
npm test
npm run test:coverage
```

---

## Project Structure

```
src/
  api/          REST API routes (Express router)
  bot/          Discord bot, slash commands, alert embeds
  db/           Cosmos DB repositories
  polling/      Scheduler, poller, diff engine
  retailers/    Target, Walmart, Pokémon Center, GameStop clients
  services/     Business logic (alerts, subscriptions, health)
  types/        TypeScript interfaces
  utils/        Logger, retry, rate limiter, env

dashboard/      React + Vite frontend (served by Express in production)

scripts/        seedProducts.ts — seed test data into Cosmos DB
tests/          Jest unit tests
```
