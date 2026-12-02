const mongoose = require("mongoose");

async function conectar() {
    await mongoose.connect(process.env.DATABASE_URL);
        console.log("Conectado ao banco de dados MongoDB com sucesso!");

    };
    module.exports = conectar;