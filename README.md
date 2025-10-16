# Portfolio & Blog API Backend

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

Este repositório contém o código-fonte do backend para um sistema de portfólio e blog pessoal. A API foi construída com foco em segurança, escalabilidade e boas práticas de desenvolvimento, utilizando Node.js, Express e TypeScript.

## ✨ Features

- **Autenticação com JWT**: Sistema seguro de registro e login usando JSON Web Tokens.
- **Autorização por Nível de Acesso (RBAC)**: Distinção de permissões entre usuários comuns (`user`) e administradores (`admin`).
- **CRUD Completo de Posts**: Usuários podem criar, ler, atualizar e deletar seus próprios posts.
- **CRUD Completo de Usuários**: Administradores podem listar e deletar usuários.
- **Upload de Imagem de Perfil**: Usuários podem fazer upload de uma foto de perfil no registro e na edição, utilizando `multer`.
- **Paginação**: Listagens de posts e usuários são paginadas para melhor performance.
- **Validação de Dados**: Validação robusta de todas as entradas da API com **Zod**.
- **Respostas Enriquecidas**: Uso de `JOIN` para incluir dados do autor nos posts, otimizando o trabalho do frontend.

## 🛠️ Stack de Tecnologias

A API foi construída utilizando as seguintes tecnologias e bibliotecas:

| Categoria              | Tecnologias                                                                                                                                                                                                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Backend**            | ![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)                                                                                                |
| **Linguagem**          | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)                                                                                                                                                                                                        |
| **Banco de Dados**     | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)                                                                                                                                                                                                        |
| **Validação**          | ![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)                                                                                                                                                                                                                             |
| **Autenticação**       | ![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white) ![Bcrypt](https://img.shields.io/badge/Bcrypt-624384?style=for-the-badge)                                                                                                                                         |
| **Upload de Arquivos** | ![Multer](https://img.shields.io/badge/Multer-CC4E9A?style=for-the-badge)                                                                                                                                                                                                                                                |
| **Dev Tools**          | ![Nodemon](https://img.shields.io/badge/Nodemon-76D04B?style=for-the-badge&logo=nodemon&logoColor=white) ![ts-node](https://img.shields.io/badge/ts--node-3178C6?style=for-the-badge&logo=ts-node&logoColor=white) ![dotenv](https://img.shields.io/badge/dotenv-ECD53F?style=for-the-badge&logo=dotenv&logoColor=black) |

## 📂 Fluxo de Pastas

A estrutura do projeto foi organizada visando a separação de responsabilidades, facilitando a manutenção e escalabilidade.

```
/
├── public/                 # Arquivos públicos acessíveis pela web.
│   └── uploads/            # Onde as imagens de perfil são salvas.
├── src/                    # ❤️ Coração do projeto com o código-fonte TypeScript.
│   ├── config/             # Configurações de bibliotecas (ex: multer).
│   ├── db/                 # Configuração da conexão com o banco de dados.
│   ├── middleware/         # Funções que interceptam requisições (autenticação, autorização).
│   ├── routes/             # Definição de todos os endpoints da API.
│   ├── schemas/            # Schemas de validação com Zod.
│   ├── utils/              # Funções "helpers" reutilizáveis (ex: paginação).
│   └── index.ts            # Ponto de entrada da aplicação que inicia o servidor.
├── .env                    # Arquivo com as variáveis de ambiente (segredos).
├── package.json            # Define os scripts e dependências do projeto.
└── tsconfig.json           # Configurações do compilador TypeScript.
```

## 🚀 Começando

Siga os passos abaixo para rodar o projeto localmente.

### Pré-requisitos

- [Node.js](https://nodejs.org/) (v16 ou superior)
- Uma instância do [PostgreSQL](https://www.postgresql.org/) rodando.

### Instalação

1.  **Clone o repositório:**

    ```bash
    git clone [https://seu-repositorio.com/projeto.git](https://seu-repositorio.com/projeto.git)
    cd projeto
    ```

2.  **Instale as dependências:**

    ```bash
    npm install
    ```

3.  **Configure o Banco de Dados:**
    Execute os scripts SQL que criamos para gerar as tabelas `users` e `posts` no seu banco de dados PostgreSQL.

4.  **Configure as Variáveis de Ambiente:**
    Crie um arquivo `.env` na raiz do projeto e preencha com base no exemplo abaixo:

    ```.env
    # Configuração do Banco de Dados
    DATABASE_URL="postgresql://SEU_USUARIO:SUA_SENHA@localhost:5432/SEU_BANCO"

    # Configuração da Aplicação
    PORT=3000
    APP_URL=http://localhost:3000

    # Segredo para o JWT
    JWT_SECRET="SEU_SEGREDO_SUPER_SECRETO_E_LONGO_AQUI"
    ```

5.  **Rode o servidor em modo de desenvolvimento:**
    ```bash
    npm run dev
    ```
    O servidor estará rodando em `http://localhost:3000`.

## ⚙️ Fluxo das Rotas (API Endpoints)

### Autenticação

| Endpoint        | Método | Descrição                                     | Proteção |
| --------------- | :----: | --------------------------------------------- | :------: |
| `/api/register` | `POST` | Registra um novo usuário com imagem opcional. | Público  |
| `/api/login`    | `POST` | Autentica um usuário e retorna um token JWT.  | Público  |

### Usuários

| Endpoint         |  Método  | Descrição                                            |  Proteção   |
| ---------------- | :------: | ---------------------------------------------------- | :---------: |
| `/api/users`     |  `GET`   | Lista todos os usuários (com paginação).             |  **Admin**  |
| `/api/users/me`  | `PATCH`  | Atualiza os dados do usuário logado (inclui imagem). | **Usuário** |
| `/api/users/:id` | `DELETE` | Deleta um usuário específico.                        |  **Admin**  |

### Posts

| Endpoint         |  Método  | Descrição                                              |     Proteção      |
| ---------------- | :------: | ------------------------------------------------------ | :---------------: |
| `/api/posts`     |  `GET`   | Lista todos os posts ou filtra por usuário (paginado). |      Público      |
| `/api/posts/:id` |  `GET`   | Busca um post específico pelo seu ID.                  |      Público      |
| `/api/posts`     |  `POST`  | Cria um novo post.                                     |    **Usuário**    |
| `/api/posts/:id` | `PATCH`  | Atualiza um post existente.                            | **Dono do Post**  |
| `/api/posts/:id` | `DELETE` | Deleta um post.                                        | **Dono ou Admin** |

## 🔑 Meios de Autenticação

Para acessar as rotas protegidas, você deve primeiro obter um token JWT através da rota `/api/login`.

Após receber o token, inclua-o no cabeçalho `Authorization` de todas as requisições para rotas protegidas, utilizando o esquema `Bearer`.

**Exemplo:**
`Authorization: Bearer seu_token_jwt_aqui`
