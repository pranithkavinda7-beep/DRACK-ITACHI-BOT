
const express = require("express");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const API_VERSION = process.env.GRAPH_API_VERSION || "v23.0";

app.get("/", (req, res) => {
  res.send("DRACK ITACHI BOT - Server Online");
});

// WhatsApp webhook verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
});

// Receive WhatsApp messages
app.post("/webhook", async (req, res) => {
  res.sendStatus(200);

  try {
    const entry = req.body.entry || [];

    for (const item of entry) {
      for (const change of item.changes || []) {
        const messages = change.value?.messages || [];

        for (const message of messages) {
          if (message.type !== "text") continue;

          const from = message.from;
          const text = message.text?.body || "";

          console.log("Message from:", from);
          console.log("Message:", text);

          if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) {
            console.log("WhatsApp API credentials not configured.");
            continue;
          }

          const response = await fetch(
            `https://graph.facebook.com/${API_VERSION}/${PHONE_NUMBER_ID}/messages`,
            {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${WHATSAPP_TOKEN}`,
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                messaging_product: "whatsapp",
                to: from,
                type: "text",
                text: {
                  body: "🔥 DRACK ITACHI BOT is online!"
                }
              })
            }
          );

          if (!response.ok) {
            console.error("WhatsApp API error:", await response.text());
          }
        }
      }
    }
  } catch (error) {
    console.error("Webhook error:", error.message);
  }
});

app.listen(PORT, () => {
  console.log("🔥 DRACK ITACHI BOT Server Started");
  console.log("Port:", PORT);
});
