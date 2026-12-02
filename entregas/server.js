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

conectar();

app.listen(3004, () => {
    console.log("Servidor de entregas rodando na porta 3004");
});