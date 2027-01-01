const bookController = new (require('../controllers/BookController.js'))

class Book {
  /** @type {string} */ id = ''
  /** @type {string} */ title = ''
  /** @type {string} */ publisher = ''
  /** @type {string[]} */ authors = []
  /** @type {string} */ summary = ''
  /** @type {string} */ isbn = ''
  /** @type {number} */ pages = 0

  constructor (book = {}) {
    this.id = book.id || ''
    this.title = book.title || ''
    this.publisher = book.publisher || ''
    this.authors = book.authors || []
    this.summary = book.summary || ''
    this.isbn = book.isbn || ''
    this.pages = book.pages || 0
  }
}

class BookHandler {

  /** @returns {Book[]} */
  static list () {
    return bookController.list().map(book => new Book(book))
  }

  /**
   * @param {string} id
   * @returns {Book}
   */
  static find (id) {
    return new Book(bookController.find(id))
  }

  /**
   * @param {string} id
   * @param {string} title
   * @param {string} publisher
   * @param {string[]} authors
   * @param {string} summary
   * @param {string} isbn
   * @param {number} pages
   * @returns {Book}
   */
  static update (id, title, publisher, authors, summary, isbn, pages) {
    return new Book(bookController.update(id, { title, publisher, authors: authors || [], summary, isbn, pages }))
  }

  /**
   * @param {string} id
   * @returns {boolean}
   */
  static remove (id) {
    bookController.delete(id)
    return true
  }

  /**
   * @param {string} title
   * @param {string} publisher
   * @param {string[]} authors
   * @param {string} summary
   * @param {string} isbn
   * @param {number} pages
   * @returns {Book}
   */
  static create (title, publisher, authors, summary, isbn, pages) {
    const request = { title, publisher, pages, isbn, authors }
    if (summary) request.summary = summary
    return new Book(bookController.create(request))
  }

}

module.exports = { BookHandler, Book }
