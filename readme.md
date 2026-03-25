# Assistente de Precificação

## Como rodar

1. Clone o projeto
2. Vá até /backend
3. Rode no terminal:

npm install

4. Execute a query da /database

5. Coloque a sua senha no campo DB_PASSWORD=sua_senha do .env

6. Rode o servidor:

node server.js

7. Abra o index.html com Live Server

OBS: 
- Para checar se o config existe, acesse: http://localhost:3000/config 
  Se der null, não existe. Se retorna um JSON, existe.

- Para resetar o banco, execute a query:

USE precificacao;
DELETE FROM servico_produto;
DELETE FROM produtos;
DELETE FROM servicos;
DELETE FROM config;

- Caso der erro ao resetar, desative o safe mode do MySQL em Edit > Preferences...
