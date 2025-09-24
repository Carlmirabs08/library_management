// Check authentication
const user = JSON.parse(sessionStorage.getItem('user'));
if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
}

// DOM Elements
const modal = document.getElementById('bookModal');
const bookForm = document.getElementById('bookForm');
const searchInput = document.getElementById('searchBooks');
const categoryFilter = document.getElementById('filterCategory');
const availabilityFilter = document.getElementById('filterAvailability');
const booksTableBody = document.getElementById('booksTableBody');
let books = [];

// Load categories
fetch('/api/categories')
    .then(response => response.json())
    .then(categories => {
        const categoryOptions = categories.map(category => 
            `<option value="${category.id}">${category.name}</option>`
        ).join('');
        document.getElementById('category').innerHTML = categoryOptions;
        categoryFilter.innerHTML = '<option value="">All Categories</option>' + categoryOptions;
    })
    .catch(error => console.error('Error loading categories:', error));

// Load books
function loadBooks() {
    fetch('/api/books')
        .then(response => response.json())
        .then(data => {
            books = data;
            displayBooks();
        })
        .catch(error => console.error('Error loading books:', error));
}

// Display books with filters
function displayBooks() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedAvailability = availabilityFilter.value;

    const filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchTerm) || 
                            book.author.toLowerCase().includes(searchTerm) ||
                            book.isbn.includes(searchTerm);
        const matchesCategory = !selectedCategory || book.categoryId === selectedCategory;
        const matchesAvailability = !selectedAvailability || book.status === selectedAvailability;
        
        return matchesSearch && matchesCategory && matchesAvailability;
    });

    booksTableBody.innerHTML = filteredBooks.map(book => `
        <tr>
            <td>${book.isbn}</td>
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td><span class="status-badge ${book.status}">${book.status}</span></td>
            <td>
                <button onclick="editBook(${book.id})" class="action-button edit">Edit</button>
                <button onclick="deleteBook(${book.id})" class="action-button delete">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Add new book
document.getElementById('addBookBtn').addEventListener('click', () => {
    document.getElementById('modalTitle').textContent = 'Add New Book';
    bookForm.reset();
    openModal();
});

// Edit book
function editBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    document.getElementById('modalTitle').textContent = 'Edit Book';
    document.getElementById('isbn').value = book.isbn;
    document.getElementById('title').value = book.title;
    document.getElementById('author').value = book.author;
    document.getElementById('category').value = book.categoryId;
    document.getElementById('description').value = book.description;
    document.getElementById('quantity').value = book.quantity;
    
    bookForm.dataset.bookId = bookId;
    openModal();
}

// Delete book
function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book?')) {
        fetch(`/api/books/${bookId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (response.ok) {
                loadBooks();
            } else {
                throw new Error('Failed to delete book');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Failed to delete book');
        });
    }
}

// Form submission
bookForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const bookData = {
        isbn: document.getElementById('isbn').value,
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        categoryId: document.getElementById('category').value,
        description: document.getElementById('description').value,
        quantity: document.getElementById('quantity').value
    };

    const bookId = bookForm.dataset.bookId;
    const method = bookId ? 'PUT' : 'POST';
    const url = bookId ? `/api/books/${bookId}` : '/api/books';

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookData)
    })
    .then(response => {
        if (response.ok) {
            closeModal();
            loadBooks();
        } else {
            throw new Error('Failed to save book');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Failed to save book');
    });
});

// Modal functions
function openModal() {
    modal.style.display = 'block';
}

function closeModal() {
    modal.style.display = 'none';
    bookForm.reset();
    delete bookForm.dataset.bookId;
}

// Close modal when clicking outside
window.addEventListener('click', function(e) {
    if (e.target === modal) {
        closeModal();
    }
});

// Search and filter handlers
searchInput.addEventListener('input', displayBooks);
categoryFilter.addEventListener('change', displayBooks);
availabilityFilter.addEventListener('change', displayBooks);

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', function(e) {
    e.preventDefault();
    sessionStorage.removeItem('user');
    window.location.href = 'index.html';
});

// Initial load
loadBooks();