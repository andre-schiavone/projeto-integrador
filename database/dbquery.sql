-- EXECUTAR ESSA QUERY PARA CRIAR O BANCO DE DADOS E ADICIONAR CREDENCIAIS NO .env

CREATE DATABASE precificacao;
USE precificacao;

CREATE TABLE config (
	id INT PRIMARY KEY,
    mao_obra DECIMAL(10,2),
    margem DECIMAL(5,2),
    aluguel DECIMAL(10,2),
    clientes INT
);

CREATE TABLE produtos(
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100),
    preco_total DECIMAL(10,2),
    quantidade_total DECIMAL(10,2)
);

CREATE TABLE servicos (
	id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100)
);

--TABELA RELACIONAMENTO N:N ENTRE SERVIÇOS E PRODUTOS  

CREATE TABLE servico_produto (
	id INT AUTO_INCREMENT PRIMARY KEY,
    servico_id INT,
    produto_id INT,
    quantidade_usada DECIMAL(10,2),
    
    FOREIGN KEY (servico_id) REFERENCES servicos(id),
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
);