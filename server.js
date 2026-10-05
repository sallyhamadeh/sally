const express = require('express');
const sequelize = require('./config/db');
const Book = require('./models/Book');


const app = express();
app.use(express.json());

app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.findAll();
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/books/:id', async (req, res) => {
        const book = await Book.findByPk(req.params.id);
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json(book);
});

app.post('/api/books', async (req, res) => {
    try {
        const books = await Book.create(req.body);
        res.status(201).json(books);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/books/:id', async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }
        await book.update(req.body);
        return res.status(201).json({ message: 'Book updated successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/books/:id', async (req, res) => {
        const book = await Book.findByPk(req.params.id);
        if (!book) {
            return res.status(404).json({ error: 'Book not found' });
        }
        await book.destroy({where: {id: req.params.id}});
        return res.status(201).json({ message: 'Book deleted successfully' });
    });

    sequelize.authenticate()
    .then(() => sequelize.sync())
    .then(() => {
        console.log('Connected to PostgreSQL');
        app.listen(3000, () => console.log('Server is running on port 3000'));
    })
    .catch(err => console.error('Database error:', err.message));
