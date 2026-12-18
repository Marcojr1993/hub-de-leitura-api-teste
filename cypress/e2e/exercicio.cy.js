/// <reference types="cypress"/>

let token
beforeEach(() => {
    cy.geraToken('admin@biblioteca.com', 'admin123').then(tkn => {
        token = tkn
    })
});

describe('GET - Teste de API - Catálogo de Livros', () => {

    it('Deve listar livros com filtros e paginação', () => {
        cy.api({
            method: 'GET',
            url: 'books',
            headers: { 'Authorization': token },
            qs: {
                page: 1,
                limit: 5,
                category: 'Ficção'
            }
        }).should(response => {
            expect(response.status).to.equal(200)
            expect(response.body.books).to.be.an('array')
            expect(response.body.books.length).to.be.at.most(5)
            expect(response.body.books[0]).to.have.property('id')
            expect(response.body.books[0]).to.have.property('title')
            expect(response.body.books[0].category).to.equal('Ficção')
        })
    });

    it('Deve obter detalhes de um livro específico', () => {
        cy.api({
            method: 'GET',
            url: 'books/2',
            headers: { 'Authorization': token }
        }).should(response => {
            expect(response.status).to.equal(200)
            expect(response.body.book.id).to.equal(2)
            expect(response.body.book).to.have.property('title')
            expect(response.body.book).to.have.property('author')
            expect(response.body.book).to.have.property('isbn')
            expect(response.body.book).to.have.property('category')
        })
    });

});

describe('POST - Teste de API - Catálogo de Livros', () => {

    it('Deve cadastrar um novo livro com sucesso', () => {
        let titulo = `Livro de Teste ${Date.now()}`
        cy.api({
            method: 'POST',
            url: 'books',
            headers: { 'Authorization': token },
            body: {
                "title": titulo,
                "author": "Autor Teste",
                "description": "Livro cadastrado pelo teste automatizado",
                "category": "Ficção",
                "isbn": `978-85-${Date.now()}`,
                "editor": "Editora Teste",
                "language": "Português",
                "publication_year": 2024,
                "pages": 200,
                "format": "Físico",
                "total_copies": 3
            }
        }).should(response => {
            expect(response.status).to.equal(201)
            expect(response.body.book).to.have.property('id')
            expect(response.body.book.author).to.equal('Autor Teste')
        })
    });

    it('Deve rejeitar livro com dados inválidos', () => {
        cy.api({
            method: 'POST',
            url: 'books',
            headers: { 'Authorization': token },
            body: {
                "title": "",
                "author": ""
            },
            failOnStatusCode: false
        }).should(response => {
            expect(response.status).to.equal(400)
        })
    });

});

describe('PUT - Teste de API - Catálogo de Livros', () => {

    it('Deve atualizar um livro previamente cadastrado - De forma dinâmica', () => {
        let titulo = `Livro para Atualizar ${Date.now()}`
        cy.api({
            method: 'POST',
            url: 'books',
            headers: { 'Authorization': token },
            body: {
                "title": titulo,
                "author": "Autor Teste",
                "description": "Livro que sera atualizado",
                "category": "Ficção",
                "isbn": `978-85-${Date.now()}`,
                "editor": "Editora Teste",
                "language": "Português",
                "publication_year": 2024,
                "pages": 200,
                "format": "Físico",
                "total_copies": 2
            }
        }).then(response => {
            let id = response.body.book.id
            cy.api({
                method: 'PUT',
                url: 'books/' + id,
                headers: { 'Authorization': token },
                body: {
                    "title": "Livro Atualizado",
                    "author": "Autor Atualizado",
                    "description": "Descricao atualizada",
                    "category": "Ficção",
                    "isbn": `978-85-${Date.now()}`,
                    "editor": "Editora Teste",
                    "language": "Português",
                    "publication_year": 2025,
                    "pages": 250,
                    "format": "Físico",
                    "total_copies": 5
                }
            }).should(response => {
                expect(response.status).to.equal(200)
            })
        })
    });

});

describe('DELETE - Teste de API - Catálogo de Livros', () => {

    it('Deve deletar um livro previamente cadastrado - De forma dinâmica', () => {
        let titulo = `Livro para Deletar ${Date.now()}`
        cy.api({
            method: 'POST',
            url: 'books',
            headers: { 'Authorization': token },
            body: {
                "title": titulo,
                "author": "Autor Teste",
                "description": "Livro que sera deletado",
                "category": "Ficção",
                "isbn": `978-85-${Date.now()}`,
                "editor": "Editora Teste",
                "language": "Português",
                "publication_year": 2024,
                "pages": 200,
                "format": "Físico",
                "total_copies": 1
            }
        }).then(response => {
            let id = response.body.book.id
            cy.api({
                method: 'DELETE',
                url: `books/${id}`,
                headers: { 'Authorization': token }
            }).should(response => {
                expect(response.status).to.equal(200)
            })
        })
    });

});
