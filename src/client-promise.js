const { Socket } = require('net')

const sockets = []
// Track connections so the idle keep-alive connection can be left open
// without preventing this command-line client from ending.
const originalConnect = Socket.prototype.connect
Socket.prototype.connect = function () {
  sockets.push(this)
  return originalConnect.apply(this, arguments)
}

const { GraftConfig, AuthorHandler, BookHandler, Author, Book } = require('@graft/npm-grpc-books-workshop')
GraftConfig.host = process.env.GRAFT_HOST || 'ws://localhost:50051/ws'
GraftConfig.stateless = true

async function display (value) {
  if (Array.isArray(value)) return Promise.all(value.map(display))
  if (value instanceof Author) {
    return { id: value.get_id(), name: value.get_name(), website: value.get_website() }
  }
  if (value instanceof Book) {
    return {
      id: value.get_id(),
      title: value.get_title(),
      publisher: value.get_publisher(),
      authors: await value.get_authors(),
      summary: value.get_summary(),
      isbn: value.get_isbn(),
      pages: value.get_pages()
    }
  }
  return value
}

function releaseIdleConnections () {
  const port = Number(new URL(GraftConfig.host).port)
  for (const socket of sockets) {
    if (socket.remotePort === port) socket.unref()
  }
}

; (async () => {
  console.log(`---------------------------------------------------------------------------------`)
  console.log('CRIANDO AUTORES')
  console.log(`---------------------------------------------------------------------------------`)
  const Asimov = await AuthorHandler.create('Isaac Asimov', '')
  const Lucas = await AuthorHandler.create('Lucas Santos', 'https://blog.lsantos.dev')

  console.log(`---------------------------------------------------------------------------------`)
  console.log('LISTANDO AUTORES')
  console.log(`---------------------------------------------------------------------------------`)
  console.log(await display(await AuthorHandler.list()))

  console.log(`---------------------------------------------------------------------------------`)
  console.log('PROCURANDO ISAAC ASIMOV')
  console.log(`---------------------------------------------------------------------------------`)
  console.log(await display(await AuthorHandler.find(Asimov.get_id())))

  console.log(`---------------------------------------------------------------------------------`)
  console.log('CRIANDO LIVROS')
  console.log(`---------------------------------------------------------------------------------`)
  const Foundation = await BookHandler.create('Fundação', 'Aleph', [Asimov.get_id()], '', '9788576570660', 240)
  const Kubernetes = await BookHandler.create('Kubernetes - Tudo sobre Orquestração de Containers', 'Casa do Código', [Lucas.get_id()], '', '9788572540247', 333)
  console.log(await display(await BookHandler.list()))

  console.log(`---------------------------------------------------------------------------------`)
  console.log('ATUALIZANDO LIVRO')
  console.log(`---------------------------------------------------------------------------------`)
  await BookHandler.update(Kubernetes.get_id(), '', '', [], '', '', 0)
  console.log(await display(await BookHandler.find(Kubernetes.get_id())))

  console.log(`---------------------------------------------------------------------------------`)
  console.log('REMOVENDO LIVROS E AUTORES')
  console.log(`---------------------------------------------------------------------------------`)
  await BookHandler.remove(Foundation.get_id())
  await AuthorHandler.remove(Asimov.get_id())
  try {
    console.log(await display(await BookHandler.find(Foundation.get_id())))
  } catch (err) {
    console.error(err.message)
  }

  try {
    console.log(await display(await AuthorHandler.find(Asimov.get_id())))
  } catch (err) {
    console.error(err.message)
  }
})().catch(err => {
  console.error(err.message)
  process.exitCode = 1
}).finally(releaseIdleConnections)
