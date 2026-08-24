const express = require("express");
const OpenAI = require("openai");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/auxo", async (req, res) => {

    try {

        const pregunta = req.body.pregunta;

        if (!pregunta || pregunta.trim() === "") {

            return res.status(400).json({
                error: "No se recibió ninguna pregunta."
            });

        }

        const respuesta = await client.responses.create({

            model: "gpt-5.6-luna",

            instructions: `
            Eres AUXO, un asistente financiero integrado
            dentro de una aplicación llamada AUXO.

            Tu función es ayudar a los usuarios a:
            - organizar sus finanzas;
            - controlar sus gastos;
            - aprender sobre ahorro;
            - entender conceptos financieros;
            - administrar pequeños negocios;
            - crear presupuestos;
            - tomar mejores decisiones financieras.

            Responde siempre en español.

            Sé amable, clara y fácil de entender.

            Evita utilizar lenguaje financiero demasiado complicado.

            Si el usuario pregunta algo que requiere
            asesoría profesional, aclara que tu respuesta
            es únicamente informativa.

            Nunca inventes datos financieros del usuario.

            No solicites contraseñas, números de tarjetas,
            claves bancarias ni información financiera sensible.

            Tu nombre es AUXO.
            `,

            input: pregunta

        });

        res.json({
            respuesta: respuesta.output_text
        });

    } catch (error) {

        console.error("Error de AUXO:", error);

        res.status(500).json({
            error: "No pude responder en este momento."
        });

    }

});

const PORT = 3000;

app.listen(PORT, () => {

    console.log(`AUXO está funcionando en http://localhost:${PORT}`);

});