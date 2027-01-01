const authorController = new (require('../controllers/AuthorController.js'))

class Author {
  /** @type {string} */ id = ''
  /** @type {string} */ name = ''
  /** @type {string} */ website = ''

  constructor (author = {}) {
    this.id = author.id || ''
    this.name = author.name || ''
    this.website = author.website || ''
  }
}

class AuthorHandler {

  /** @returns {Author[]} */
  static list () {
    return authorController.list().map(author => new Author(author))
  }

  /**
   * @param {string} id
   * @returns {Author}
   */
  static find (id) {
    return new Author(authorController.find(id))
  }

  /**
   * @param {string} id
   * @param {string} name
   * @param {string} website
   * @returns {Author}
   */
  static update (id, name, website) {
    return new Author(authorController.update(id, { name, website }))
  }

  /**
   * @param {string} id
   * @returns {boolean}
   */
  static remove (id) {
    authorController.delete(id)
    return true
  }

  /**
   * @param {string} name
   * @param {string} website
   * @returns {Author}
   */
  static create (name, website) {
    const request = website ? { name, website } : { name }
    return new Author(authorController.create(request))
  }

}

module.exports = { AuthorHandler, Author }
