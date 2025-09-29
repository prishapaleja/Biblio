// Virtual Book Library - Main Script
let booksGrid = document.getElementById('books-grid');
let searchForm = document.querySelector('.search');
let searchInput = document.querySelector('.input');
let darkModeToggle = document.querySelector('.switch input');
let currentBooks = [];
let currentPage = 1;
let isLoading = false;
let currentSort = 'all';

function init() {
    setupEventListeners();
    addSortButton();
    loadAllBooks();
    setupDarkMode();
}

function setupEventListeners() {
    // Search functionality
    searchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleSearch();
    });

    // Reset search
    const resetButton = document.querySelector('.reset');
    resetButton.addEventListener('click', function() {
        searchInput.value = '';
        loadAllBooks();
    });

    // Dark mode toggle
    darkModeToggle.addEventListener('change', function() {
        toggleDarkMode();
    });

    // Infinite scroll
    window.addEventListener('scroll', function() {
        if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 1000) {
            loadMoreBooks();
        }
    });
}

function addSortButton() {
    // Add sort button to the top right of the books grid area
    const sortContainer = document.createElement('div');
    sortContainer.className = 'flex justify-end mb-4 px-4';
    
    const sortSelect = document.createElement('select');
    sortSelect.id = 'genre-sort';
    sortSelect.className = 'bg-white text-black p-2 rounded-lg border border-gray-300 cursor-pointer shadow-md';
    sortSelect.innerHTML = `
        <option value="all">All Books</option>
        <option value="fiction">Fiction</option>
        <option value="science_fiction">Science Fiction</option>
        <option value="mystery">Mystery</option>
        <option value="romance">Romance</option>
        <option value="fantasy">Fantasy</option>
        <option value="biography">Biography</option>
        <option value="history">History</option>
        <option value="philosophy">Philosophy</option>
    `;
    
    sortSelect.addEventListener('change', function() {
        currentSort = this.value;
        loadBooksByGenre(currentSort);
    });
    
    sortContainer.appendChild(sortSelect);
    
    // Insert before books grid
    booksGrid.parentNode.insertBefore(sortContainer, booksGrid);
}

async function loadAllBooks() {
    showLoading();
    try {
        const response = await fetch('https://openlibrary.org/search.json?q=subject:fiction&limit=48&page=1');
        const data = await response.json();
        
        currentBooks = data.docs || [];
        displayBooksWithShelves(currentBooks);
        currentPage = 1;
    } catch (error) {
        console.error('Error loading books:', error);
        showError('Failed to load books. Please try again.');
    } finally {
        hideLoading();
    }
}

async function loadBooksByGenre(genre) {
    if (genre === 'all') {
        loadAllBooks();
        return;
    }
    
    showLoading();
    try {
        const query = `subject:${genre}`;
        const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=48&page=1`);
        const data = await response.json();
        
        currentBooks = data.docs || [];
        displayBooksWithShelves(currentBooks);
        currentPage = 1;
    } catch (error) {
        console.error('Error loading books by genre:', error);
        showError('Failed to load books. Please try again.');
    } finally {
        hideLoading();
    }
}

async function handleSearch() {
    const query = searchInput.value.trim();
    if (!query) return;

    showLoading();
    try {
        const response = await fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=48&page=1`);
        const data = await response.json();
        
        currentBooks = data.docs || [];
        displayBooksWithShelves(currentBooks);
        currentPage = 1;
    } catch (error) {
        console.error('Error searching books:', error);
        showError('Search failed. Please try again.');
    } finally {
        hideLoading();
    }
}

function displayBooksWithShelves(books) {
    booksGrid.innerHTML = '';
    
    if (books.length === 0) {
        booksGrid.innerHTML = '<div class="col-span-full text-center py-12 text-gray-500">No books found.</div>';
        return;
    }
    
    // Calculate books per row based on screen size
    const booksPerRow = window.innerWidth >= 1024 ? 6 : (window.innerWidth >= 768 ? 4 : 2);
    
    for (let i = 0; i < books.length; i += booksPerRow) {
        const rowBooks = books.slice(i, i + booksPerRow);
        
        // Create row container
        const rowContainer = document.createElement('div');
        rowContainer.className = `grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 px-4 mb-0`;
        
        // Add books to row
        rowBooks.forEach(book => {
            const bookCard = createBookCard(book);
            rowContainer.appendChild(bookCard);
        });
        
        booksGrid.appendChild(rowContainer);
        
        // Add wooden shelf right after the row with margin
        const shelfDiv = document.createElement('div');
        shelfDiv.className = 'px-2 mb-6';
        shelfDiv.innerHTML = '<img src="imgs/wood.webp" class="w-screen h-5">';
        booksGrid.appendChild(shelfDiv);
    }
    
    // Add event listeners to all book cards
    addBookCardListeners(booksGrid);
}

function createBookCard(book) {
    const bookDiv = document.createElement('div');
    bookDiv.className = 'book-card cursor-pointer transition hover:scale-105 hover:shadow-lg';
    bookDiv.setAttribute('data-book', JSON.stringify(book));
    
    const coverImg = book.cover_i 
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
        : 'https://via.placeholder.com/200x300/f0f0f0/666666?text=No+Cover';
    
    const title = book.title || 'Unknown Title';

    bookDiv.innerHTML = `
        <div class="bg-white shadow-md overflow-hidden h-full">
            <img src="${coverImg}" alt="${title}" class="w-full h-90 object-cover" onerror="this.src='https://via.placeholder.com/200x300/f0f0f0/666666?text=No+Cover'">
        </div>
    `;

    return bookDiv;
}

function addBookCardListeners(container) {
    const bookCards = container.querySelectorAll('.book-card');
    bookCards.forEach(card => {
        card.addEventListener('click', function() {
            const book = JSON.parse(this.getAttribute('data-book'));
            openBookModal(book);
        });
    });
}

function openBookModal(book) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4';
    modal.id = 'book-modal';

    const coverImg = book.cover_i 
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
        : 'https://via.placeholder.com/300x400/f0f0f0/666666?text=No+Cover';

    const title = book.title || 'Unknown Title';
    const author = book.author_name ? book.author_name.join(', ') : 'Unknown Author';
    const year = book.first_publish_year || 'Unknown Year';
    const description = book.description || 'No description available.';

    // Check if book is already saved
    const savedBooks = getSavedBooks();
    const isBookSaved = savedBooks.some(saved => saved.key === book.key);
    const savedBook = savedBooks.find(saved => saved.key === book.key);

    modal.innerHTML = `
        <div class="max-w-4xl bg-black p-0 rounded-4xl relative">
            <div class="glass max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6">
                    <div class="flex justify-between items-start mb-4">
                        <h2 class="text-2xl font-bold text-white">${title}</h2>
                        <button id="close-modal" class="text-white hover:text-gray-300 text-2xl">&times;</button>
                    </div>
                    
                    <div class="flex flex-col md:flex-row gap-6">
                        <div class="flex-shrink-0">
                            <img src="${coverImg}" alt="${title}" class="w-48 h-64 object-cover rounded-lg shadow-md mx-auto">
                        </div>
                        
                        <div class="flex-1">
                            <p class="text-white mb-2"><strong>Author:</strong> ${author}</p>
                            <p class="text-white mb-2"><strong>Year:</strong> ${year}</p>
                            <p class="text-white mb-4"><strong>Description:</strong> ${description}</p>
                            
                            <div class="mb-4">
                                <label class="block text-white mb-2"><strong>Personal Notes:</strong></label>
                                <textarea id="book-notes" class="w-full p-3 border border-gray-300 rounded-lg resize-vertical bg-white text-black" rows="3" placeholder="Add your personal notes about this book...">${savedBook?.notes || ''}</textarea>
                            </div>
                            
                            <div class="flex gap-3">
                                <button id="save-book" class="glass px-4 py-2 text-white rounded-lg hover:bg-white hover:text-black transition">
                                    ${isBookSaved ? 'Update Book' : 'Save to My Books'}
                                </button>
                                ${isBookSaved ? '<button id="remove-book" class="glass px-4 py-2 text-white rounded-lg hover:bg-red-500 transition">Remove from My Books</button>' : ''}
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

    document.getElementById('save-book').addEventListener('click', function() {
        saveBook(book, document.getElementById('book-notes').value);
        document.body.removeChild(modal);
    });

    if (document.getElementById('remove-book')) {
        document.getElementById('remove-book').addEventListener('click', function() {
            removeBook(book.key);
            document.body.removeChild(modal);
        });
    }
}

function saveBook(book, notes) {
    const savedBooks = getSavedBooks();
    const bookToSave = {
        key: book.key,
        title: book.title,
        author_name: book.author_name,
        first_publish_year: book.first_publish_year,
        cover_i: book.cover_i,
        notes: notes,
        savedAt: new Date().toISOString()
    };

    // Remove existing entry if it exists
    const filteredBooks = savedBooks.filter(saved => saved.key !== book.key);
    filteredBooks.push(bookToSave);

    localStorage.setItem('savedBooks', JSON.stringify(filteredBooks));
    showNotification('"' + book.title + '" saved to your library!');
}

function removeBook(bookKey) {
    const savedBooks = getSavedBooks();
    const filteredBooks = savedBooks.filter(saved => saved.key !== bookKey);
    localStorage.setItem('savedBooks', JSON.stringify(filteredBooks));
    showNotification('Book removed from your library.');
}

function getSavedBooks() {
    const saved = localStorage.getItem('savedBooks');
    return saved ? JSON.parse(saved) : [];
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
        body.dark select { background-color: #2d2d2d !important; color: white !important; }
        body.dark select option { background-color: #2d2d2d; color: white; }
        body.dark .bg-white.text-black { background-color: #2d2d2d !important; color: white !important; }
        body.dark .border-black { border-color: #555 !important; }
    `;
    document.head.appendChild(style);
}

function removeDarkModeStyles() {
    const darkStyle = document.getElementById('dark-mode-styles');
    if (darkStyle) {
        darkStyle.remove();
    }
}

function showLoading() {
    booksGrid.innerHTML = `
        <div class="col-span-full flex justify-center items-center py-12">
            <div class="bg-white text-black p-6 rounded-lg shadow-md">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-3"></div>
                <span>Loading books...</span>
            </div>
        </div>
    `;
}

function hideLoading() {
    // Loading will be replaced by actual content
}

function showError(message) {
    booksGrid.innerHTML = `
        <div class="col-span-full flex justify-center items-center py-12">
            <div class="glass text-center p-6">
                <p class="text-white mb-4">${message}</p>
                <button onclick="location.reload()" class="glass px-4 py-2 text-white rounded-lg hover:bg-white hover:text-black transition">
                    Retry
                </button>
            </div>
        </div>
    `;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg transition-all duration-300';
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

async function loadMoreBooks() {
    if (isLoading) return;
    
    currentPage++;
    isLoading = true;
    
    try {
        let query;
        if (searchInput.value.trim()) {
            query = encodeURIComponent(searchInput.value.trim());
        } else if (currentSort === 'all') {
            query = 'subject:fiction';
        } else {
            query = `subject:${currentSort}`;
        }
        
        const response = await fetch(`https://openlibrary.org/search.json?q=${query}&limit=24&page=${currentPage}`);
        const data = await response.json();
        
        if (data.docs && data.docs.length > 0) {
            currentBooks = [...currentBooks, ...data.docs];
            displayBooksWithShelves(currentBooks);
        }
    } catch (error) {
        console.error('Error loading more books:', error);
    } finally {
        isLoading = false;
    }
}

// Handle responsive layout changes
window.addEventListener('resize', function() {
    if (currentBooks.length > 0) {
        displayBooksWithShelves(currentBooks);
    }
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Add utility CSS for animations and styling
const style = document.createElement('style');
style.textContent = `
    .animate-spin {
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
    
    .book-card:hover {
        transform: translateY(-5px);
    }
`;
document.head.appendChild(style);