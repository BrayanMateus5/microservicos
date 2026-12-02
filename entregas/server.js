const express = require("express");
const mongoose = require("mongoose");
const conectar = require("./db");

const app = express();

app.use(express.json());

const entregaSchema = new mongoose.Schema({
    pedidoId: { type: Number, required: true },
    endereco: { type: String, required: true },
    status: {
        type: String, 
        enum: ["PREPARANDO", "ENVIADO", "EM_ROTA", "ENTREGUE", "CANCELADO"], default: "PREPARANDO" 
    },
    codigo_rastreio: { type: String, required: true },
});

const Entrega = mongoose.model("Entrega", entregaSchema);

app.get("/entregas", async (req, res) => {
    try {
        const entregas = await Entrega.find();
        res.json(entregas);
    } catch (error) {
        res.status(500).json({ error: "Erro ao buscar entregas" });
    }
});

app.get("/entregas/:id", async (req, res) => {
    try {
        const entrega = await Entrega.findById(req.params.id);

        if (!entrega) {
            return res.status(404).json({ 
                erro: "Entrega não encontrada" 
            });
        }

        res.json(entrega);
    } catch (erro) {
        if (erro.name === "CastError") {
            return res.status(400).json({ 
                erro: "ID inválido" 
            });
        }

        res.status(500).json({ 
            erro: "Erro ao buscar entrega" 
        });
    }
});

conectar();

app.listen(3004, () => {
    console.log("Servidor de entregas rodando na porta 3004");
});