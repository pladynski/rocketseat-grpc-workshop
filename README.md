## Graftcode version

This fork replaces gRPC between the two client scripts and the books and authors service with [Graftcode](https://www.graftcode.com). The server and each client remain separate processes. The server listens on port 50051 and still stores data in `src/data/.db/authors.json` and `src/data/.db/books.json`.

### What changed

- `src/handlers/AuthorHandler.js` and `src/handlers/BookHandler.js`: the gRPC callback handlers became public static methods of `AuthorHandler` and `BookHandler`, returning `Author` and `Book` objects. The controllers and JSON repositories in `src/controllers/` and `src/data/` are unchanged.
- `src/server.js` exports these classes for Graftcode Gateway (`gg` 1.5.1). The `grpc` dependency and the `proto/` definitions are no longer needed and were removed.
- `src/client-promise.js` and `src/client-callback.js` call the Graftcode-generated package `@graft/npm-grpc-books-workshop@1.0.0` over WebSockets. `npm run start:client` now runs `src/client-promise.js`; previously it referred to `src/client.js`, which did not exist.
- Listing authors and books returns arrays of objects. Removing an entry returns `true`.

### Diff from upstream (cf7eb36..e100147)

Measured with `git diff --numstat cf7eb36..e100147`.

| Scope | Files | Lines removed | Lines added |
| --- | ---: | ---: | ---: |
| Clients: src/client-promise.js, src/client-callback.js | 2 | 66 | 112 |
| Backend: src/server.js, src/handlers/ | 3 | 83 | 125 |
| Protobuf definitions: proto/ | 3 | 96 | 0 |
| Dependency manifest and ignore file: package.json, .gitignore | 2 | 5 | 5 |
| Lockfile: package-lock.json | 1 | 1367 | 65 |
| Total before this README section | 11 | 1617 | 307 |

Excluding the lockfile: 10 files, 250 lines removed and 242 lines added.

### How to run

Requirements: Node.js (tested with 24.24.0) and Graftcode Gateway `gg` ([installation](https://github.com/grft-dev/graftcode-quick-start-guide)).

```bash
git clone https://github.com/pladynski/rocketseat-grpc-workshop.git
cd rocketseat-grpc-workshop
npm ci --ignore-scripts
```

Start the server in one terminal and a client in another, from the repository root:

```bash
npm run start:server          # gg, ws://localhost:50051/ws
```

```bash
node src/client-promise.js
# or
node src/client-callback.js
```

Set `GRAFT_HOST` to connect the clients to another Gateway address. The generated package is recorded in `package-lock.json`. To regenerate it, run the `npm install --registry ...` command returned by `curl http://localhost:50051/npm`.

### Links

- [Graftcode](https://www.graftcode.com)
- [Graftcode documentation](https://docs.graftcode.com)
- [gRPC vs. Graftcode](https://www.graftcode.com/compare/grpc)
- [Expose a JavaScript backend](https://github.com/grft-dev/graftcode-quick-start-guide/blob/main/2-expose-backend/javascript.md)
- [Connect JavaScript microservices](https://github.com/grft-dev/graftcode-quick-start-guide/blob/main/3-connect-microservices/javascript.md)

---

# workshop de comunicação de microsserviços com gRPC

> Exemplo de cliente gRPC para o evento Do/While da RocketSeat em 2020

## Instalação

1. Clone o repositório
2. Execute `npm install` na raiz do repositório

## Execução

Navegue para a pasta raiz do projeto

1. Execute `npm run start:server` em um terminal limpo
2. Em outro terminal a parte, execute `node src/client-promise.js`

## Leitura complementar:

- [O guia do gRPC](https://blog.lsantos.dev/guia-grpc-1/)

## Expert

| [<img src="https://github.com/khaosdoctor.png" width="75px;"/>][1] |
| :-: |
|[Lucas Santos][1]|

[1]: https://lsantos.dev

## Duvidas e sugestões

Acesse meu site e fale comigo em qualquer uma das minhas redes sociais: [https://lsantos.dev](https://lsantos.dev)
