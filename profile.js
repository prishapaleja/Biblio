// Profile Page - Saved Books Management
let savedBooksGrid = document.getElementById('saved-books-grid');
let searchInput = document.querySelector('.input');
let darkModeToggle = document.querySelector('.switch input');

function init() {
    setupEventListeners();
    loadSavedBooks();
    setupDarkMode();
    addCreateBookButton();
    addCreateBookButtonTopRight();
}

function setupEventListeners() {
    // Search functionality for saved books
    document.querySelector('.search').addEventListener('submit', function(e) {
        e.preventDefault();
        filterSavedBooks();
    });

    // Reset search
    document.querySelector('.reset').addEventListener('click', function() {
        searchInput.value = '';
        loadSavedBooks();
    });

    // Dark mode toggle
    darkModeToggle.addEventListener('change', function() {
        toggleDarkMode();
    });
}

function addCreateBookButton() {
    const createButton = document.createElement('button');
    createButton.className = 'bg-white text-black fixed bottom-6 right-6 p-4 rounded-full shadow-lg hover:bg-gray-200 transition z-50';
    createButton.innerHTML = `
        <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2v10m0 0v10m0-10h10m-10 0H2"/>
        </svg>
    `;
    createButton.title = 'Create New Book';
    
    createButton.addEventListener('click', function() {
        openCreateBookModal();
    });
    
    document.body.appendChild(createButton);
}

function addCreateBookButtonTopRight() {
    // Add create book button to the top right of the saved books area
    const createContainer = document.createElement('div');
    createContainer.className = 'flex justify-end mb-4 px-4';
    
    const createButton = document.createElement('button');
    createButton.className = 'bg-white text-black px-4 py-2 rounded-lg shadow-md hover:bg-gray-200 transition';
    createButton.innerHTML = '+ Create Book';
    
    createButton.addEventListener('click', function() {
        openCreateBookModal();
    });
    
    createContainer.appendChild(createButton);
    
    // Insert before saved books grid
    savedBooksGrid.parentNode.insertBefore(createContainer, savedBooksGrid);
}

function loadSavedBooks() {
    const savedBooks = getSavedBooks();
    
    if (savedBooks.length === 0) {
        showEmptyState();
        return;
    }

    displaySavedBooksWithShelves(savedBooks);
}

function filterSavedBooks() {
    const query = searchInput.value.toLowerCase().trim();
    if (!query) {
        loadSavedBooks();
        return;
    }

    const savedBooks = getSavedBooks();
    const filteredBooks = savedBooks.filter(function(book) {
        return book.title.toLowerCase().includes(query) ||
               (book.author_name && book.author_name.join(', ').toLowerCase().includes(query)) ||
               (book.notes && book.notes.toLowerCase().includes(query));
    });

    displaySavedBooksWithShelves(filteredBooks);
}

function displaySavedBooksWithShelves(books) {
    savedBooksGrid.innerHTML = '';
    savedBooksGrid.classList.remove('grid');
    
    if (books.length === 0) {
        savedBooksGrid.innerHTML = '<div class="text-center py-12 text-gray-500">No books found.</div>';
        return;
    }
    
    // Calculate books per row based on screen size
    const booksPerRow = window.innerWidth >= 1024 ? 6 : (window.innerWidth >= 768 ? 4 : 2);
    
    for (let i = 0; i < books.length; i += booksPerRow) {
        const rowBooks = books.slice(i, i + booksPerRow);
        
        // Create row container
        const rowContainer = document.createElement('div');
        rowContainer.className = 'grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 px-4 mb-0';
        
        // Add books to row
        rowBooks.forEach(function(book) {
            const bookCard = createSavedBookCard(book);
            rowContainer.appendChild(bookCard);
        });
        
        savedBooksGrid.appendChild(rowContainer);
        
        // Add wooden shelf right after the row with margin
        const shelfDiv = document.createElement('div');
        shelfDiv.className = 'px-3 mb-6';
        shelfDiv.innerHTML = '<img src="imgs/wood.webp" class="w-screen h-5">';
        savedBooksGrid.appendChild(shelfDiv);
    }
}

function createSavedBookCard(book) {
    const bookDiv = document.createElement('div');
    bookDiv.className = 'book-card cursor-pointer transition hover:scale-105 hover:shadow-lg relative group';
    
    const coverImg = book.cover_i 
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
        : book.customCover || 'https://via.placeholder.com/200x300/f0f0f0/666666?text=No+Cover';
    
    const title = book.title || 'Unknown Title';
    const hasNotes = book.notes && book.notes.trim().length > 0;

    bookDiv.innerHTML = `
        <div class="bg-white shadow-md overflow-hidden h-full">
            <div class="relative">
                <img src="${coverImg}" alt="${title}" class="w-full h-90 object-cover" onerror="this.src='https://via.placeholder.com/200x300/f0f0f0/666666?text=No+Cover'">
                ${hasNotes ? '<div class="absolute top-2 right-2 bg-yellow-400 text-yellow-800 text-xs px-2 py-1 rounded-full">Notes</div>' : ''}
                ${book.isCustom ? '<div class="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">Custom</div>' : ''}
                
                <!-- Action buttons - show on hover -->
                <div class="absolute inset-0 bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
                    <button class="edit-book glass text-white p-2 rounded-full hover:bg-white hover:text-black transition" title="Edit">
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                        </svg>
                    </button>
                    <button class="delete-book glass text-white p-2 rounded-full hover:bg-red-500 hover:text-white transition" title="Delete">
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `;

    // Add click event to open modal
    bookDiv.addEventListener('click', function(e) {
        if (e.target.closest('.edit-book') || e.target.closest('.delete-book')) {
            return;
        }
        openBookModal(book);
    });

    // Edit button event
    bookDiv.querySelector('.edit-book').addEventListener('click', function(e) {
        e.stopPropagation();
        openEditBookModal(book);
    });

    // Delete button event
    bookDiv.querySelector('.delete-book').addEventListener('click', function(e) {
        e.stopPropagation();
        confirmDeleteBook(book);
    });

    return bookDiv;
}

function openBookModal(book) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.id = 'book-modal';

    const coverImg = book.cover_i 
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
        : book.customCover || 'https://via.placeholder.com/300x400/f0f0f0/666666?text=No+Cover';

    modal.innerHTML = `
        <div class="max-w-4xl bg-black p-0 rounded-4xl relative">
            <div class="glass max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6">
                    <div class="flex justify-between items-start mb-4">
                        <h2 class="text-2xl font-bold text-white">${book.title}</h2>
                        <button id="close-modal" class="text-white hover:text-gray-300 text-2xl">&times;</button>
                    </div>
                    
                    <div class="flex flex-col md:flex-row gap-6">
                        <div class="flex-shrink-0">
                            <img src="${coverImg}" alt="${book.title}" class="w-48 h-64 object-cover rounded-lg shadow-md mx-auto">
                        </div>
                        
                        <div class="flex-1">
                            <p class="text-white mb-2"><strong>Author:</strong> ${book.author_name ? book.author_name.join(', ') : 'Unknown Author'}</p>
                            <p class="text-white mb-2"><strong>Year:</strong> ${book.first_publish_year || 'Unknown Year'}</p>
                            <p class="text-white mb-4"><strong>Saved:</strong> ${new Date(book.savedAt).toLocaleDateString()}</p>
                            
                            <div class="mb-4">
                                <label class="block text-white mb-2"><strong>Personal Notes:</strong></label>
                                <div class="w-full p-3 glass border border-gray-300 rounded-lg min-h-[100px] whitespace-pre-wrap text-white">${book.notes || 'No notes added yet.'}</div>
                            </div>
                            
                            <div class="flex gap-3">
                                <button id="edit-book" class="glass px-4 py-2 text-white rounded-lg hover:bg-white hover:text-black transition">
                                    Edit Book
                                </button>
                                <button id="remove-book" class="glass px-4 py-2 text-white rounded-lg hover:bg-red-500 transition">
                                    Remove from Library
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Modal event listeners
    document.getElementById('close-modal').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });

    document.getElementById('edit-book').addEventListener('click', function() {
        document.body.removeChild(modal);
        openEditBookModal(book);
    });

    document.getElementById('remove-book').addEventListener('click', function() {
        document.body.removeChild(modal);
        confirmDeleteBook(book);
    });
}

function openCreateBookModal() {
    openEditBookModal(null, true);
}

function openEditBookModal(book, isCreating) {
    if (isCreating === undefined) isCreating = false;
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.id = 'edit-book-modal';

    const title = book?.title || '';
    const author = book?.author_name ? book.author_name.join(', ') : '';
    const year = book?.first_publish_year || '';
    const notes = book?.notes || '';
    const customCover = book?.customCover || '';

    modal.innerHTML = `
        <div class="max-w-4xl bg-black p-0 rounded-4xl relative">
            <div class="glass max-w-md w-full">
                <div class="p-6">
                    <div class="flex justify-between items-start mb-4">
                        <h2 class="text-xl font-bold text-white">${isCreating ? 'Create New Book' : 'Edit Book'}</h2>
                        <button id="close-modal" class="text-white hover:text-gray-300 text-2xl">&times;</button>
                    </div>
                    
                    <form id="book-form" class="space-y-4">
                        <div>
                            <label class="block text-white mb-1"><strong>Title:</strong></label>
                            <input type="text" id="book-title" value="${title}" class="w-full p-2 border border-gray-300 rounded-lg" required>
                        </div>
                        
                        <div>
                            <label class="block text-white mb-1"><strong>Author:</strong></label>
                            <input type="text" id="book-author" value="${author}" class="w-full p-2 border border-gray-300 rounded-lg" required>
                        </div>
                        
                        <div>
                            <label class="block text-white mb-1"><strong>Year:</strong></label>
                            <input type="number" id="book-year" value="${year}" class="w-full p-2 border border-gray-300 rounded-lg" min="0" max="2025">
                        </div>
                        
                        <div>
                            <label class="block text-white mb-1"><strong>Cover Image URL (optional):</strong></label>
                            <input type="url" id="book-cover" value="${customCover}" class="w-full p-2 border border-gray-300 rounded-lg" placeholder="https://example.com/image.jpg">
                        </div>
                        
                        <div>
                            <label class="block text-white mb-1"><strong>Personal Notes:</strong></label>
                            <textarea id="book-notes" class="w-full p-2 border border-gray-300 rounded-lg resize-vertical" rows="4" placeholder="Add your thoughts about this book...">${notes}</textarea>
                        </div>
                        
                        <div class="flex gap-3 pt-2">
                            <button type="submit" class="glass px-4 py-2 text-white rounded-lg hover:bg-white hover:text-black transition">
                                ${isCreating ? 'Create Book' : 'Save Changes'}
                            </button>
                            <button type="button" id="cancel-edit" class="glass px-4 py-2 text-white rounded-lg hover:bg-gray-500 transition">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Modal event listeners
    document.getElementById('close-modal').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    document.getElementById('cancel-edit').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });

    document.getElementById('book-form').addEventListener('submit', function(e) {
        e.preventDefault();
        saveBookChanges(book, isCreating);
        document.body.removeChild(modal);
    });
}

function saveBookChanges(originalBook, isCreating) {
    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();
    const year = document.getElementById('book-year').value.trim();
    const notes = document.getElementById('book-notes').value.trim();
    const customCover = document.getElementById('book-cover').value.trim();

    if (!title || !author) {
        showNotification('Title and Author are required!', 'error');
        return;
    }

    const savedBooks = getSavedBooks();
    
    if (isCreating) {
        // Create new book
        const newBook = {
            key: '/works/custom_' + Date.now(),
            title: title,
            author_name: [author],
            first_publish_year: year ? parseInt(year) : null,
            customCover: customCover,
            notes: notes,
            isCustom: true,
            savedAt: new Date().toISOString()
        };
        
        savedBooks.push(newBook);
        showNotification('Book created successfully!');
    } else {
        // Edit existing book
        const bookIndex = savedBooks.findIndex(function(b) { return b.key === originalBook.key; });
        if (bookIndex !== -1) {
            savedBooks[bookIndex] = Object.assign({}, savedBooks[bookIndex], {
                title: title,
                author_name: [author],
                first_publish_year: year ? parseInt(year) : null,
                customCover: customCover,
                notes: notes,
                updatedAt: new Date().toISOString()
            });
            showNotification('Book updated successfully!');
        }
    }

    localStorage.setItem('savedBooks', JSON.stringify(savedBooks));
    loadSavedBooks();
}

function confirmDeleteBook(book) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.id = 'confirm-delete-modal';

    modal.innerHTML = `
        <div class="max-w-4xl bg-black p-0 rounded-4xl relative">
            <div class="glass max-w-sm w-full">
                <div class="p-6">
                    <h2 class="text-xl font-bold text-white mb-4">Confirm Delete</h2>
                    <p class="text-white mb-6">Are you sure you want to remove "${book.title}" from your library? This action cannot be undone.</p>
                    
                    <div class="flex gap-3">
                        <button id="confirm-delete" class="glass px-4 py-2 text-white rounded-lg hover:bg-red-500 transition">
                            Delete
                        </button>
                        <button id="cancel-delete" class="glass px-4 py-2 text-white rounded-lg hover:bg-gray-500 transition">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('confirm-delete').addEventListener('click', function() {
        removeBook(book.key);
        document.body.removeChild(modal);
        showNotification('"' + book.title + '" removed from your library.');
    });

    document.getElementById('cancel-delete').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function removeBook(bookKey) {
    const savedBooks = getSavedBooks();
    const filteredBooks = savedBooks.filter(function(saved) { return saved.key !== bookKey; });
    localStorage.setItem('savedBooks', JSON.stringify(filteredBooks));
    loadSavedBooks();
}

function getSavedBooks() {
    const saved = localStorage.getItem('savedBooks');
    return saved ? JSON.parse(saved) : [];
}

function showEmptyState() {
    savedBooksGrid.innerHTML = `
        <div class="flex flex-col items-center justify-center py-12 text-center">
            <div class="glass p-8 max-w-md">
                <svg class="w-24 h-24 text-white mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
                </svg>
                <h3 class="text-xl font-semibold text-white mb-2">No Books Saved Yet</h3>
                <p class="text-white mb-4">Start building your personal library by saving books from the main page or create your own custom books.</p>
                <div class="space-x-3">
                    <a href="index.html" class="glass px-4 py-2 text-white rounded-lg hover:bg-white hover:text-black transition">
                        Browse Books
                    </a>
                    <button onclick="document.querySelector('.fixed.bottom-6').click()" class="glass px-4 py-2 text-white rounded-lg hover:bg-white hover:text-black transition">
                        Create Book
                    </button>
                </div>
            </div>
        </div>
    `;
}

function setupDarkMode() {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    if (darkMode) {
        document.body.classList.add('dark');
        darkModeToggle.checked = true;
        addDarkModeStyles();
    }
}

function toggleDarkMode() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('darkMode', isDark);
    
    if (isDark) {
        addDarkModeStyles();
    } else {
        removeDarkModeStyles();
    }
}

function addDarkModeStyles() {
    if (document.getElementById('dark-mode-styles')) return;
    
    const style = document.createElement('style');
    style.id = 'dark-mode-styles';
    style.textContent = `
        body.dark { background-color: #1a1a1a !important; color: #ffffff !important; }
        body.dark .bg-gradient-to-b { background: linear-gradient(to bottom, #2a2a2a, #1a1a1a) !important; }
        body.dark .bg-white { background-color: #2d2d2d !important; }
        body.dark .bg-white.text-black { background-color: #2d2d2d !important; color: white !important; }
        body.dark .hover\\:bg-gray-200:hover { background-color: #374151 !important; }
    `;
    document.head.appendChild(style);
}

function removeDarkModeStyles() {
    const darkStyle = document.getElementById('dark-mode-styles');
    if (darkStyle) {
        darkStyle.remove();
    }
}

function showNotification(message, type) {
    const bgColor = type === 'error' ? 'bg-red-500' : 'bg-green-500';
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg transition-all duration-300`;
    notification.style.zIndex = '9999';
    notification.style.transform = 'translateX(100%)';
    notification.style.minWidth = '250px';
    
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Force reflow and then animate in
    requestAnimationFrame(function() {
        notification.style.transform = 'translateX(0)';
    });
    
    // Remove after 4 seconds
    setTimeout(function() {
        notification.style.transform = 'translateX(100%)';
        setTimeout(function() {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Handle responsive layout changes
window.addEventListener('resize', function() {
    const savedBooks = getSavedBooks();
    if (savedBooks.length > 0) {
        displaySavedBooksWithShelves(savedBooks);
    }
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Add utility CSS
const style = document.createElement('style');
style.textContent = `
    .book-card:hover {
        transform: translateY(-5px);
    }
    
    .space-y-4 > * + * {
        margin-top: 1rem;
    }
    
    .space-x-3 > * + * {
        margin-left: 0.75rem;
    }
`;
document.head.appendChild(style);