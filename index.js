import express from "express";
import bodyParser from "body-parser";
import twilio from "twilio";
import OpenAI from "openai";

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
const openai = new OpenAI({ apiKey: process.env.OPENAI_KEY });

app.get("/", (req, res) => res.send("OK - Bot Arcadia activo"));

app.post("/whatsapp", async (req, res) => {
  const msg = req.body.Body || "";
  const from = req.body.From;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Eres el asistente de ventas profesional de Arcadia (FILAMENTOS COMPANY EIRL). Respondes cordial, claro y orientado a cerrar ventas."
        },
        { role: "user", content: msg }
      ]
    });

    const reply = completion.choices?.[0]?.message?.content || "Gracias por escribirnos. ¿Qué prenda necesitas cotizar?";

    await client.messages.create({
      from: "whatsapp:+14155238886",
      to: from,
      body: reply
    });
  } catch (e) {
    console.error(e);
  }

  res.status(200).send("OK");
});

const PORT = process.env.PORT || 3000; // IMPORTANTE para Render
app.listen(PORT, () => console.log("Servidor arriba en puerto", PORT));
