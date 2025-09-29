// Communities Page - Join and Create Communities
let communitiesGrid = document.getElementById('communities-grid');
let searchInput = document.querySelector('.input');
let darkModeToggle = document.querySelector('.switch input');
let allCommunities = [];

function init() {
    setupEventListeners();
    loadCommunities();
    setupDarkMode();
    addCreateCommunityButton();
}

function setupEventListeners() {
    // Search functionality for communities
    document.querySelector('.search').addEventListener('submit', function(e) {
        e.preventDefault();
        filterCommunities();
    });

    // Reset search
    document.querySelector('.reset').addEventListener('click', function() {
        searchInput.value = '';
        displayCommunities(allCommunities);
    });

    // Dark mode toggle
    darkModeToggle.addEventListener('change', function() {
        toggleDarkMode();
    });
}

function addCreateCommunityButton() {
    // Add create community button to the top right
    const createContainer = document.createElement('div');
    createContainer.className = 'flex justify-end mb-6 px-4';
    
    const createButton = document.createElement('button');
    createButton.className = 'bg-white text-black px-4 py-2 rounded-lg shadow-md hover:bg-gray-200 transition';
    createButton.innerHTML = '+ Create Community';
    
    createButton.addEventListener('click', function() {
        openCreateCommunityModal();
    });
    
    createContainer.appendChild(createButton);
    
    // Insert before communities grid
    communitiesGrid.parentNode.insertBefore(createContainer, communitiesGrid);

    // Add floating create button
    const floatingButton = document.createElement('button');
    floatingButton.className = 'bg-white text-black fixed bottom-6 right-6 p-4 rounded-full shadow-lg hover:bg-gray-200 transition z-50';
    floatingButton.innerHTML = `
        <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2v10m0 0v10m0-10h10m-10 0H2"/>
        </svg>
    `;
    floatingButton.title = 'Create New Community';
    
    floatingButton.addEventListener('click', function() {
        openCreateCommunityModal();
    });
    
    document.body.appendChild(floatingButton);
}

function loadCommunities() {
    // Load saved communities from localStorage and add some default ones
    const savedCommunities = getSavedCommunities();
    const defaultCommunities = getDefaultCommunities();
    
    // Merge default communities with saved user data
    allCommunities = defaultCommunities.map(function(defaultCommunity) {
        const savedCommunity = savedCommunities.find(function(saved) {
            return saved.id === defaultCommunity.id;
        });
        if (savedCommunity) {
            return Object.assign({}, defaultCommunity, {
                isJoined: savedCommunity.isJoined,
                memberCount: savedCommunity.memberCount
            });
        }
        return defaultCommunity;
    });
    
    // Add custom communities
    const customCommunities = savedCommunities.filter(function(saved) {
        return saved.isCustom;
    });
    allCommunities = allCommunities.concat(customCommunities);
    
    displayCommunities(allCommunities);
}

function getDefaultCommunities() {
    return [
        {
            id: 'sci-fi-readers',
            name: 'Science Fiction Readers',
            description: 'A community for lovers of science fiction books and stories. Discuss your favorite sci-fi novels, share recommendations, and explore the future of literature.',
            memberCount: 1247,
            category: 'Genre',
            isJoined: false,
            createdAt: '2024-01-15',
            image: 'imgs/scifi.webp'
        },
        {
            id: 'mystery-lovers',
            name: 'Mystery & Thriller Enthusiasts',
            description: 'Discuss your favorite mystery novels, share recommendations, and dive deep into plot twists and character development in thriller books.',
            memberCount: 892,
            category: 'Genre',
            isJoined: false,
            createdAt: '2024-02-03',
            image: 'imgs/mystery.jpeg'
        },
        {
            id: 'book-club-central',
            name: 'Book Club Central',
            description: 'Monthly book discussions and reading challenges. Join our community for structured reading sessions and meaningful literary conversations.',
            memberCount: 2156,
            category: 'Discussion',
            isJoined: false,
            createdAt: '2024-01-08',
            image: 'imgs/book_club.jpg'
        },
        {
            id: 'indie-authors',
            name: 'Independent Authors',
            description: 'Support and discover new independent authors and their works. Connect with writers, share your own stories, and find your next favorite indie book.',
            memberCount: 634,
            category: 'Authors',
            isJoined: false,
            createdAt: '2024-03-12',
            image: 'imgs/authors.jpeg'
        },
        {
            id: 'fantasy-realm',
            name: 'Fantasy Realm',
            description: 'Epic fantasy discussions, world-building, and character analysis. Explore magical worlds and discuss your favorite fantasy series and authors.',
            memberCount: 1834,
            category: 'Genre',
            isJoined: false,
            createdAt: '2024-01-22',
            image: 'imgs/fantasy.jpeg'
        },
        {
            id: 'classic-literature',
            name: 'Classic Literature Society',
            description: 'Exploring timeless classics and their impact on modern writing. Discuss the great works of literature and their enduring relevance.',
            memberCount: 756,
            category: 'Academic',
            isJoined: false,
            createdAt: '2024-02-18',
            image: 'imgs/literature.webp'
        }
    ];
}

function filterCommunities() {
    const query = searchInput.value.toLowerCase().trim();
    if (!query) {
        displayCommunities(allCommunities);
        return;
    }

    const filteredCommunities = allCommunities.filter(function(community) {
        return community.name.toLowerCase().includes(query) ||
               community.description.toLowerCase().includes(query) ||
               community.category.toLowerCase().includes(query);
    });

    displayCommunities(filteredCommunities);
}

function displayCommunities(communities) {
    communitiesGrid.innerHTML = '';
    
    if (communities.length === 0) {
        communitiesGrid.innerHTML = '<div class="text-center py-12 text-gray-500">No communities found.</div>';
        return;
    }
    
    // Process communities in groups of 3
    for (let i = 0; i < communities.length; i += 3) {
        const rowCommunities = communities.slice(i, i + 3);
        
        // Create row container
        const rowDiv = document.createElement('div');
        rowDiv.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 mb-6';
        
        // Add each community card to the row
        rowCommunities.forEach(function(community) {
            const communityCard = createCommunityCard(community);
            rowDiv.appendChild(communityCard);
        });
        
        communitiesGrid.appendChild(rowDiv);
        
        // Add wooden shelf after each row
        const shelfDiv = document.createElement('div');
        shelfDiv.className = 'px-3 mb-6';
        shelfDiv.innerHTML = '<img src="imgs/wood.webp" class="w-full h-5">';
        communitiesGrid.appendChild(shelfDiv);
    }
}

function createCommunityCard(community) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer overflow-hidden';
    
    const joinButtonText = community.isJoined ? 'Joined' : 'Join';
    const joinButtonStyle = community.isJoined 
        ? 'bg-green-500 hover:bg-green-600' 
        : 'bg-blue-500 hover:bg-blue-600';

    cardDiv.innerHTML = `
        <div class="relative">
            <img src="${community.image}" alt="${community.name}" class="w-40 object-cover">
            <div class="absolute top-3 right-3">
                <span class="bg-white text-gray-800 px-2 py-1 rounded-full text-xs font-medium">${community.category}</span>
            </div>
        </div>
        
        <div class="p-5">
            <h3 class="font-bold text-xl text-gray-800 mb-2">${community.name}</h3>
            <p class="text-gray-600 text-sm mb-4 leading-relaxed">${community.description}</p>
            
            <div class="flex justify-between items-center">
                <span class="text-gray-500 text-sm font-medium">${community.memberCount.toLocaleString()} members</span>
                <button class="join-btn ${joinButtonStyle} text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors" 
                        data-community-id="${community.id}">
                    ${joinButtonText}
                </button>
            </div>
        </div>
    `;

    // Add click event to open community modal (but not on join button)
    cardDiv.addEventListener('click', function(e) {
        if (e.target.classList.contains('join-btn')) {
            return; // Don't open modal if join button was clicked
        }
        openCommunityModal(community);
    });

    // Join button click handler
    const joinBtn = cardDiv.querySelector('.join-btn');
    joinBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleJoinCommunity(community.id);
    });

    return cardDiv;
}

function toggleJoinCommunity(communityId) {
    const community = allCommunities.find(function(c) { return c.id === communityId; });
    if (!community) return;

    community.isJoined = !community.isJoined;
    
    if (community.isJoined) {
        community.memberCount++;
        showNotification('Joined "' + community.name + '" successfully!');
    } else {
        community.memberCount--;
        showNotification('Left "' + community.name + '" community.');
    }
    
    // Save updated communities
    saveCommunities();
    
    // Refresh display
    displayCommunities(allCommunities);
}

function openCommunityModal(community) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4';

    const joinButtonText = community.isJoined ? 'Leave Community' : 'Join Community';
    const joinButtonClass = community.isJoined 
        ? 'glass px-4 py-2 text-white rounded-lg hover:bg-red-500 transition'
        : 'glass px-4 py-2 text-white rounded-lg hover:bg-blue-500 transition';

    modal.innerHTML = `
        <div class="max-w-4xl bg-black p-0 rounded-4xl relative">
            <div class="glass max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6">
                    <div class="flex justify-between items-start mb-4">
                        <h2 class="text-2xl font-bold text-white">${community.name}</h2>
                        <button id="close-modal" class="text-white hover:text-gray-300 text-2xl">&times;</button>
                    </div>
                    
                    <img src="${community.image}" alt="${community.name}" class="w-full h-48 object-cover rounded-lg mb-4">
                    
                    <div class="flex justify-between items-center mb-4">
                        <span class="bg-white text-black px-3 py-1 rounded-full text-sm font-medium">${community.category}</span>
                        <span class="text-white">${community.memberCount.toLocaleString()} members</span>
                    </div>
                    
                    <p class="text-white mb-4 leading-relaxed">${community.description}</p>
                    
                    <p class="text-gray-300 text-sm mb-6">Created on ${new Date(community.createdAt).toLocaleDateString()}</p>
                    
                    <div class="flex gap-3">
                        <button id="join-community" class="${joinButtonClass}" data-community-id="${community.id}">
                            ${joinButtonText}
                        </button>
                        <button id="view-posts" class="glass px-4 py-2 text-white rounded-lg hover:bg-gray-600 transition">
                            View Posts
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Close modal events
    document.getElementById('close-modal').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });

    // Join/leave button
    document.getElementById('join-community').addEventListener('click', function() {
        toggleJoinCommunity(community.id);
        document.body.removeChild(modal);
    });

    // View posts placeholder
    document.getElementById('view-posts').addEventListener('click', function() {
        showNotification('Community posts feature coming soon!');
    });
}

function openCreateCommunityModal() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4';

    modal.innerHTML = `
        <div class="max-w-4xl bg-black p-0 rounded-4xl relative">
            <div class="glass max-w-md w-full">
                <div class="p-6">
                    <div class="flex justify-between items-start mb-4">
                        <h2 class="text-xl font-bold text-white">Create New Community</h2>
                        <button id="close-modal" class="text-white hover:text-gray-300 text-2xl">&times;</button>
                    </div>
                    
                    <form id="community-form">
                        <div class="mb-4">
                            <label class="block text-white mb-2 font-medium">Community Name:</label>
                            <input type="text" id="community-name" class="w-full p-3 border border-gray-300 rounded-lg" required>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-white mb-2 font-medium">Description:</label>
                            <textarea id="community-description" class="w-full p-3 border border-gray-300 rounded-lg" rows="3" required></textarea>
                        </div>
                        
                        <div class="mb-4">
                            <label class="block text-white mb-2 font-medium">Category:</label>
                            <select id="community-category" class="w-full p-3 border border-gray-300 rounded-lg" required>
                                <option value="">Select a category</option>
                                <option value="Genre">Genre</option>
                                <option value="Discussion">Discussion</option>
                                <option value="Authors">Authors</option>
                                <option value="Academic">Academic</option>
                                <option value="Local">Local</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        
                        <div class="mb-6">
                            <label class="block text-white mb-2 font-medium">Community Image URL (optional):</label>
                            <input type="url" id="community-image" class="w-full p-3 border border-gray-300 rounded-lg" placeholder="https://example.com/image.jpg">
                        </div>
                        
                        <div class="flex gap-3">
                            <button type="submit" class="glass px-4 py-2 text-white rounded-lg hover:bg-white hover:text-black transition flex-1">
                                Create Community
                            </button>
                            <button type="button" id="cancel-create" class="glass px-4 py-2 text-white rounded-lg hover:bg-gray-500 transition">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Modal events
    document.getElementById('close-modal').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    document.getElementById('cancel-create').addEventListener('click', function() {
        document.body.removeChild(modal);
    });

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });

    // Form submission
    document.getElementById('community-form').addEventListener('submit', function(e) {
        e.preventDefault();
        createCommunity();
        document.body.removeChild(modal);
    });
}

function createCommunity() {
    const name = document.getElementById('community-name').value.trim();
    const description = document.getElementById('community-description').value.trim();
    const category = document.getElementById('community-category').value;
    const image = document.getElementById('community-image').value.trim() || 
        'https://via.placeholder.com/400x250/6B7280/ffffff?text=' + encodeURIComponent(name);

    if (!name || !description || !category) {
        showNotification('Please fill in all required fields!', 'error');
        return;
    }

    const newCommunity = {
        id: 'custom_' + Date.now(),
        name: name,
        description: description,
        category: category,
        image: image,
        memberCount: 1,
        isJoined: true,
        createdAt: new Date().toISOString().split('T')[0],
        isCustom: true
    };

    allCommunities.unshift(newCommunity);
    saveCommunities();
    displayCommunities(allCommunities);
    showNotification('Community "' + name + '" created successfully!');
}

function getSavedCommunities() {
    const saved = localStorage.getItem('userCommunities');
    return saved ? JSON.parse(saved) : [];
}

function saveCommunities() {
    localStorage.setItem('userCommunities', JSON.stringify(allCommunities));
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
        body.dark .text-gray-800 { color: #ffffff !important; }
        body.dark .text-gray-600 { color: #9CA3AF !important; }
        body.dark .text-gray-500 { color: #6B7280 !important; }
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
    notification.className = 'fixed top-20 right-4 ' + bgColor + ' text-white px-6 py-3 rounded-lg shadow-lg transition-all duration-300';
    notification.style.zIndex = '9999';
    notification.style.transform = 'translateX(100%)';
    notification.style.minWidth = '250px';
    
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    requestAnimationFrame(function() {
        notification.style.transform = 'translateX(0)';
    });
    
    setTimeout(function() {
        notification.style.transform = 'translateX(100%)';
        setTimeout(function() {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Add CSS
const style = document.createElement('style');
style.textContent = `
    .transition-all {
        transition: all 0.3s ease;
    }
    
    .-translate-y-2 {
        transform: translateY(-8px);
    }
    
    .leading-relaxed {
        line-height: 1.625;
    }
`;
document.head.appendChild(style);