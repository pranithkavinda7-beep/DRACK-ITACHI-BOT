
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  Browsers
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const fs = require("fs");

const BOT_NAME = "DRACK ITACHI BOT";
const PREFIX = ".";
const PHONE_NUMBER = process.env.PHONE_NUMBER;

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("./auth_info");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    browser: Browsers.macOS("Desktop")
  });

  sock.ev.on("creds.update", saveCreds);

  if (!state.creds.registered) {
    if (!PHONE_NUMBER) {
      console.log("Set PHONE_NUMBER in environment variables.");
    } else {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(
            PHONE_NUMBER.replace(/[^0-9]/g, "")
          );

          console.log("\n================================");
          console.log("🔥 " + BOT_NAME);
          console.log("PAIRING CODE: " + code);
          console.log("================================\n");
        } catch (error) {
          console.error("Pairing error:", error.message);
        }
      }, 3000);
    }
  }

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const jid = msg.key.remoteJid;
      if (!jid || jid === "status@broadcast") continue;

      const text =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        "";

      if (!text.startsWith(PREFIX)) continue;

      const command = text.slice(PREFIX.length)
        .trim().toLowerCase();

      if (command === "ping") {
        await sock.sendMessage(jid, {
          text: "🔥 DRACK ITACHI BOT is Online!"
        });
      }

      if (command === "menu") {
        await sock.sendMessage(jid, {
          text:
            "╭━━〔 DRACK ITACHI BOT 〕━━╮\n" +
            "┃ Owner : සන්කුට්ටා\n" +
            "┃ Mode  : PUBLIC\n" +
            "┃ Prefix: .\n" +
            "╰━━━━━━━━━━━━━━━━━━╯\n\n" +
            ".ping - Check Bot\n" +
            ".menu - Show Menu"
        });
      }
    }
  });

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log("✅ " + BOT_NAME + " Connected!");
    }

    if (connection === "close") {
      const status =
        lastDisconnect?.error?.output?.statusCode;

      if (status === DisconnectReason.loggedOut) {
        console.log("❌ Logged out. Pair again.");
        return;
      }

      console.log("Connection closed. Reconnecting...");
      setTimeout(() => {
        startBot().catch(console.error);
      }, 5000);
    }
  });
}

startBot().catch(console.error);
