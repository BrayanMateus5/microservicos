const express = require("express");
const mongoose = require("mongoose");
const conectar = require("./db");
const axios = require("axios");

const PEDIDOS_URL = process.env.PEDIDOS_URL || "http://localhost:3002";
const app = express();
app.use(express.json());

function gerarCodigoRastreio() {
  const numero = Math.floor(Math.random() * 1000000000)
    .toString()
    .padStart(9, "0");

  return `BR${numero}`;
}

const entregaSchema = new mongoose.Schema({
  pedido_id: { type: Number, required: true },
  endereco: { type: String, required: true },
  status: {
    type: String,
    enum: ["PREPARANDO", "ENVIADO", "EM_TRANSITO", "ENTREGUE", "CANCELADO"],
    default: "PREPARANDO",
  },
  codigo_rastreio: { type: String, required: true },
});

const Entrega = mongoose.model("Entrega", entregaSchema);

app.get("/entregas", async (req, res) => {
  try {
    const entregas = await Entrega.find();
    res.json(entregas);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ error: "Erro ao buscar entregas" });
  }
});

app.get("/entregas/:id", async (req, res) => {
  try {
    const entrega = await Entrega.findById(req.params.id);

    if (!entrega) {
      return res.status(404).json({
        erro: "Entrega não encontrada",
      });
    }

    res.json(entrega);
  } catch (erro) {
    console.error(erro);
    if (erro.name === "CastError") {
      return res.status(400).json({
        erro: "ID inválido",
      });
    }

    res.status(500).json({
      erro: "Erro ao buscar entrega",
    });
  }
});

app.post("/entregas", async (req, res) => {
  const { pedido_id, endereco } = req.body;

  if (!pedido_id || !endereco) {
    return res.status(400).json({
      erro: "pedido_id e endereco são obrigatórios",
    });
  }

  try {
    await axios.get(`${PEDIDOS_URL}/pedidos/${pedido_id}`, {
      timeout: 3000,
    });
  } catch (erro) {
    console.error(erro);
    if (erro.response?.status === 404) {
      return res.status(400).json({
        erro: "Pedido não encontrado",
      });
    }

    return res.status(503).json({
      erro: "Serviço de Pedidos indisponível",
    });
  }

  try {
    const entrega = await Entrega.create({
      pedido_id,
      endereco,
      codigo_rastreio: gerarCodigoRastreio(),
    });

    res.status(201).json(entrega);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: "Erro ao criar entrega",
    });
  }
});
app.get("/entregas/pedido/:pedido_id", async (req, res) => {
    try {
        const entrega = await Entrega.findOne({
            pedido_id: req.params.pedido_id
        });

        if (!entrega) {
            return res.status(404).json({
                erro: "Nenhuma entrega encontrada para este pedido"
            });
        }

        res.json(entrega);
    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: "Erro ao buscar entrega do pedido"
        });
    }
});
app.put("/entregas/:id/status", async (req, res) => {
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({
            erro: "status é obrigatório"
        });
    }

    try {
        const entrega = await Entrega.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!entrega) {
            return res.status(404).json({
                erro: "Entrega não encontrada"
            });
        }

        res.json(entrega);
    } catch (erro) {
        if (erro.name === "CastError") {
            return res.status(400).json({ erro: "ID inválido" });
        }

        if (erro.name === "ValidationError") {
            return res.status(400).json({ erro: "Status inválido" });
        }

        console.error(erro);
        res.status(500).json({
            erro: "Erro ao atualizar status"
        });
    }
});

conectar();

app.listen(3004, () => {
  console.log("Servidor de entregas rodando na porta 3004");
});
