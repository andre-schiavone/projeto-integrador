const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const app = express();

app.use(cors());

app.use(express.json());

require("dotenv").config();

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect(err => {
    if(err){
        console.error("Erro ao conectar:", err);
    } else{
        console.log("Conectado ao MySQL com sucesso!");
    }
});

app.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});

app.post("/config", (req,res) => {
    const {maoObra, margem, aluguel, clientes} = req.body;

    const sql = `
        INSERT INTO config (id, mao_obra, margem, aluguel, clientes)
        VALUES (1, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            mao_obra = VALUES(mao_obra),
            margem = VALUES(margem),
            aluguel = VALUES(aluguel),
            clientes = VALUES(clientes)
    `;

    db.query(sql, [maoObra, margem, aluguel, clientes], (err) => {
        if(err){
            console.error(err);
            return res.status(500).send("Erro ao salvar config");
        }

        res.send("Config salva com sucesso");
    });
});

app.get("/config", (req, res) => {
    db.query("SELECT * FROM config WHERE id = 1", (err, result) => {
        if(err){
            console.error(err);
            return res.status(500).send("Erro ao buscar config");
        }

        res.json(result[0] || null);
    });
});

app.post("/servico", (req, res) => {
    const {nome, produtos} = req.body;

    db.query("INSERT INTO servicos (nome) VALUES (?)", [nome], (err, result) => {
        if(err) return res.status(500).send(err);

        const servicoId = result.insertId;

        let inseridos = 0;
        let total = produtos.length;

        if(total === 0){
            return res.send("Serviço salvo sem produtos!");
        }

        produtos.forEach(p => {
            db.query(
                "INSERT INTO produtos (nome, preco_total, quantidade_total) VALUES (?, ?, ?)",
                [p.nome, p.preco, p.quantidadeTotal],
                (err, resultProduto) => {
                    if(err) console.error(err);

                    const produtoId = resultProduto.insertId;

                    db.query(
                        "INSERT INTO servico_produto (servico_id, produto_id, quantidade_usada) VALUES (?, ?, ?)",
                        [servicoId, produtoId, p.quantidadeUsada],
                        () => {
                            inseridos++;

                            if(inseridos === total){
                                return res.send("Serviço salvo com sucesso!");
                            }
                        }
                    );
                }
            );
        });
    });
});