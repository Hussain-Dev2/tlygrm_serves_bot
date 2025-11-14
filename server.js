import express from "express";
import { Telegraf } from "telegraf";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const bot = new Telegraf(process.env.BOT_TOKEN);

// -------- BOT HANDLERS ----------
bot.start(ctx => ctx.reply("Welcome! Bot is running on Railway 🚀"));
bot.on("text", ctx => ctx.reply(`You said: ${ctx.message.text}`));

// -------- Webhook Setup ----------
app.use(bot.webhookCallback("/bot"));
app.get("/", (req, res) => res.send("Bot running on Railway 🚀"));

const PORT = process.env.PORT || 3000;
const WEBHOOK_URL = process.env.WEBHOOK_URL;

// Start server
app.listen(PORT, async () => {
    console.log(`Server listening on port ${PORT}`);
    if (WEBHOOK_URL) {
        const fullWebhook = `${WEBHOOK_URL}/bot`;
        try {
            await bot.telegram.setWebhook(fullWebhook);
            console.log("Webhook set:", fullWebhook);
        } catch (err) {
            console.log("Webhook Error:", err);
        }
    }
});
