const setupForm = document.querySelector(".setup-form");
const servicoForm = document.querySelector(".servico-form");

async function carregarConfig(){
    const res = await fetch("http://localhost:3000/config");
    const config = await res.json();

    const temConfig = config && config.mao_obra !== null && config.mao_obra !== undefined;

    if(temConfig){
        setupForm.style.display = "none";
        servicoForm.style.display = "flex";
    } else{
        setupForm.style.display = "flex";
        servicoForm.style.display = "none";
    }

    return config;
}

let configGlobal;

carregarConfig().then(config => {
    configGlobal = {
        ...config,
        mao_obra: Number(config.mao_obra),
        margem: Number(config.margem),
        aluguel: Number(config.aluguel),
        clientes: Number(config.clientes)
    };
});

if(setupForm){
    setupForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const dados = {
            maoObra: parseMoeda(document.getElementById("mao-obra").value) || 0,
            margem: parseFloat(document.getElementById("margem").value) || 0,
            aluguel: parseMoeda(document.getElementById("aluguel").value) || 0,
            clientes: parseInt(document.getElementById("clientes").value) || 0
        };

        fetch("http://localhost:3000/config", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        }).then(() => location.reload());

    }
)};

function addProduto() {
    const container = document.querySelector(".lista-produtos-container");

    const div = document.createElement("div");
    div.classList.add("produto");

    div.innerHTML = `
        <input class="nome-produto" placeholder="Nome do produto">
        <input class="preco-produto moeda"type="text" placeholder="Preço total (R$)">
        <input class="quantidade-total" type="number" placeholder="Quantidade total">
        <input class="quantidade-usada" type="number" placeholder="Quantidade usada">
        <hr>
    `;

    container.appendChild(div);

    aplicarMascaraMoeda();
}

function aplicarMascaraMoeda() {
    document.querySelectorAll(".moeda, #mao-obra, #aluguel").forEach(moneyInput => {
        moneyInput.oninput = (e) => {
            let valor = e.target.value;

            // remove tudo que não for número ou vírgula
            valor = valor.replace(/[^0-9,]/g, "");

            // impede mais de uma vírgula
            const partes = valor.split(",");
            if(partes.length > 2){
                valor = partes[0] + "," + partes[1];
            }

            // limita 2 casas decimais
            valor = valor.replace(/(\,\d{2})\d+/, "$1");

            e.target.value = valor;
        };
    });
}

function parseMoeda(valor) {
    return parseFloat(valor.replace(",", ".")) || 0;
}

/*CÁLCULOS*/

/*Criando um array pra salvar os produtos */
function getProdutos() {
    const produtos = [];

    document.querySelectorAll(".produto").forEach(prod => {
        const nome = prod.querySelector(".nome-produto").value;
        const preco = parseMoeda(prod.querySelector(".preco-produto").value);
        const quantidadeTotal = parseFloat(prod.querySelector(".quantidade-total").value) || 0;
        const quantidadeUsada = parseFloat(prod.querySelector(".quantidade-usada").value) || 0;

        produtos.push({nome, preco, quantidadeTotal, quantidadeUsada});
    });

    return produtos;
}

function calcularCustoProdutos(produtos) {
    let total = 0;

    produtos.forEach(p => {
        if(p.quantidadeTotal > 0){
            const custoUnitario = p.preco / p.quantidadeTotal;
            const custo = custoUnitario * p.quantidadeUsada;
            total += custo;
        }
    });

    return total;
}

function calcularCustoAluguel(aluguel, clientesSemana){
    const clientesMes = clientesSemana * 4;
    return clientesMes > 0 ? aluguel / clientesMes : 0;
}

function calcularPrecoFinal(config, produtos){
    const custoProdutos = calcularCustoProdutos(produtos);
    const custoAluguel = calcularCustoAluguel(config.aluguel, config.clientes);

    const subtotal = custoProdutos + config.mao_obra + custoAluguel;

    const precoFinal = subtotal * (1 + config.margem / 100);

    return {
        custoProdutos,
        custoAluguel,
        subtotal,
        precoFinal
    };
}

if(servicoForm){
    servicoForm.addEventListener("submit", function(e) {
        e.preventDefault();

        if(!configGlobal){
            alert("Config ainda não carregou!");
            return;
        }

        const produtos = getProdutos();

        const config = configGlobal;

        const resultado = calcularPrecoFinal(config, produtos);

        const resultadoDiv = document.getElementById("resultado");

        resultadoDiv.innerHTML = `
            <p>Custo produtos: ${formatarMoeda(resultado.custoProdutos)}</p>
            <p>Custo aluguel: ${formatarMoeda(resultado.custoAluguel)}</p>
            <p>Subtotal: ${formatarMoeda(resultado.subtotal)}</p>
            <h2>Preço final: ${formatarMoeda(resultado.precoFinal)}</h2>
        `;

        fetch("http://localhost:3000/servico", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nome: document.getElementById("nome-servico").value,
                produtos: produtos
            })
        }).then(() => alert("Serviço salvo!"));
    });
}

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

aplicarMascaraMoeda();