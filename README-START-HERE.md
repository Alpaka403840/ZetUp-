# ZetUp — GitHub Pages + Telegram bot (Termux / TeleBot)

## Project layout
- `index.html`, `cases.html`, `profile.html`, `rocket.html` — site pages in repository root.
- `theme.css`, `app.js`, `config.js`, `icons.js`, `wallet.js` — shared frontend files, also in root.
- `bot/` — Telegram bot on `pyTelegramBotAPI` (TeleBot), intended to run in Termux.

## Design and wallet panel
The whole interface uses Midnight Black (`#090B08`), Lime Green (`#B8F34A`) and Pure White (`#FFFFFF`), with Manrope typography, Lucide icons and flat surfaces without neon or sharp gradients. The Gram control in the top bar opens a gift-only top-up panel. Crypto top-ups are not offered. The gift link uses `GIFT_RECEIVER_USERNAME` from `config.js`; gift credit is not automatic and must only be applied after the project admin verifies receipt.

## Publish the website on GitHub Pages
1. Upload the contents of this archive to the repository root (do not upload an extra wrapper folder).
2. Open GitHub **Settings → Pages**.
3. Select branch `main` and folder `/ (root)`.
4. In `config.js`, set `BOT_USERNAME`, `GIFT_RECEIVER_USERNAME` and `API_BASE` as described below.

## Configure the public website
Edit `config.js`:

```js
window.ZETUP_CONFIG = {
  BOT_USERNAME: 'YourZetUpBot',
  GIFT_RECEIVER_USERNAME: 'YourTelegramUsername',
  API_BASE: 'https://YOUR-HTTPS-TUNNEL.example'
};
```

These are public values. Do not put `BOT_TOKEN`, `ADMIN_API_KEY` or other secrets in this file.

## Run the bot in Termux
```bash
pkg update -y && pkg upgrade -y
pkg install python git -y
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git ZetUp
cd ZetUp/bot
pip install -r requirements.txt
cp .env.example .env
nano .env
python bot.py
```

Fill `BOT_TOKEN`, `BOT_USERNAME`, `GIFT_RECEIVER_USERNAME`, `WEBAPP_URL` and `ADMIN_API_KEY` in `bot/.env`. Never upload `.env` to GitHub.

## API and Telegram Mini App authentication
GitHub Pages serves static files only. The bot's local API must be exposed through an HTTPS tunnel for server-side Telegram `initData` validation and referral-card delivery. Configure the tunnel URL as `API_BASE` in `config.js`, then keep both the bot and tunnel running in Termux. `WEBAPP_URL` in `bot/.env` must be the published GitHub Pages URL.

## Telegram Business and gifts
Connect the bot in Telegram Business and grant only the permissions needed. Gift transfer/credit is not faked: Telegram gift operations require valid Business permissions and supported gift types. The website's gift top-up panel currently provides the receiver contact link and explains that credit is applied only after manual verification. Crypto payment is intentionally absent.

## Security
- Never commit `bot/.env`, tokens, database files or admin secrets.
- Never place the bot token or admin key in frontend files.
- `GIFT_RECEIVER_USERNAME` is a public Telegram username, not a secret.

## Главная и каталог игр
На главной размещены карточки «Ракетка» (rocket.html) и «Кейсы с подарками» (cases.html). Колесо удачи в проект не добавлено. Для будущих игр предусмотрен небольшой блок «Скоро».
