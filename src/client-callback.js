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

async function handle (err, result) {
  if (err) return console.error(err.message)
  console.log(await display(result))
}

function call (promise) {
  return Promise.resolve(promise).then(result => handle(null, result), err => handle(err))
}


const calls = [
  AuthorHandler.list(),
  AuthorHandler.find('5fbee76ca1280650228170cf'),
  AuthorHandler.remove('5fbebfe7b5871a850811b65a'),
  AuthorHandler.create('Isaac Asimov', ''),
  AuthorHandler.update('5fbebfb8e97724840f6f2831', 'Lucas Santos', ''),

  BookHandler.list(),
  BookHandler.find('5fbee86be0443b5569d9e57d'),
  BookHandler.create('Fundação', 'Aleph', ['5fbee76ca1280650228170cf'], '', 'xxxxx', 280),
  BookHandler.remove('5fbee86be0443b5569d9e57d'),
  BookHandler.update('5fbee86be0443b5569d9e57d', '', '', [], '', '', 250)
]

Promise.allSettled(calls.map(call)).finally(releaseIdleConnections)
