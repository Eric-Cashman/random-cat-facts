/**
 * Main Application Logic for Cat Facts Explorer
 */

// DOM Elements
const randomFactBtn = document.getElementById('randomFactBtn');
const shareFactBtn = document.getElementById('shareFactBtn');
const randomFactText = document.getElementById('randomFactText');
const randomFactMeta = document.getElementById('randomFactMeta');
const randomFactCard = document.getElementById('randomFactCard');
const errorMessage = document.getElementById('errorMessage');
const loadingIndicator = document.getElementById('loadingIndicator');
const factCount = document.getElementById('factCount');
const getMultipleBtn = document.getElementById('getMultipleBtn');
const factsGrid = document.getElementById('factsGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const searchResults = document.getElementById('searchResults');
const favoritesContainer = document.getElementById('favoritesContainer');
const toast = document.getElementById('toast');

// Stats elements
const factsViewedEl = document.getElementById('factsViewed');
const favoriteCountEl = document.getElementById('favoriteCount');
const searchCountEl = document.getElementById('searchCount');

// Application State
let currentFact = null;
let allFacts = [];
let favorites = [];
let stats = {
    factsViewed: 0,
    searchCount: 0
};

/**
 * Initialize the application
 */
function init() {
    // Load data from localStorage
    loadFavorites();
    loadStats();
    
    // Event listeners
    randomFactBtn.addEventListener('click', handleRandomFact);
    shareFactBtn.addEventListener('click', handleShareFact);
    getMultipleBtn.addEventListener('click', handleGetMultipleFacts);
    searchBtn.addEventListener('click', handleSearch);
    clearSearchBtn.addEventListener('click', handleClearSearch);
    
    // Search on Enter key
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Load initial random fact
    handleRandomFact();
    
    // Update stats display
    updateStatsDisplay();
    
    console.log('🐱 Cat Facts Explorer initialized!');
    console.log('💡 Tip: Open console and run testCatFactsAPI() to see API tests');
}

/**
 * Handle get random fact
 */
async function handleRandomFact() {
    hideError();
    showLoading();
    
    try {
        const fact = await CatFactsAPI.getRandomFact();
        currentFact = fact;
        
        displayRandomFact(fact);
        incrementStat('factsViewed');
        shareFactBtn.classList.remove('hidden');
        
    } catch (error) {
        showError(error.message);
        console.error('Random fact error:', error);
    } finally {
        hideLoading();
    }
}

/**
 * Display random fact
 * @param {Object} fact - Fact object
 */
function displayRandomFact(fact) {
    if (!CatFactsAPI.validateFact(fact)) {
        showError('Invalid fact data received');
        return;
    }
    
    randomFactText.textContent = fact.text;
    
    // Add favorite button if not exists
    let favoriteBtn = randomFactCard.querySelector('.favorite-btn-inline');
    if (!favoriteBtn) {
        favoriteBtn = document.createElement('button');
        favoriteBtn.className = 'favorite-btn-inline';
        favoriteBtn.onclick = () => toggleFavorite(fact);
        randomFactCard.appendChild(favoriteBtn);
    }
    
    // Update favorite button state
    const isFavorite = favorites.some(f => f.text === fact.text);
    favoriteBtn.textContent = isFavorite ? '❤️' : '🤍';
    favoriteBtn.className = `favorite-btn-inline ${isFavorite ? 'active' : ''}`;
    
    // Display metadata
    const stats = CatFactsAPI.getFactStats(fact);
    randomFactMeta.innerHTML = `
        <div style="display: flex; justify-content: space-around; flex-wrap: wrap; gap: 15px;">
            <span>📏 ${stats.length} characters</span>
            <span>📝 ${stats.wordCount} words</span>
            ${stats.createdAt ? `<span>📅 ${new Date(stats.createdAt).toLocaleDateString()}</span>` : ''}
        </div>
    `;
    randomFactMeta.classList.remove('hidden');
}

/**
 * Handle share fact
 */
function handleShareFact() {
    if (!currentFact) return;
    
    const text = `🐱 Cat Fact: ${currentFact.text}\n\nShared from Cat Facts Explorer`;
    
    // Try Web Share API first
    if (navigator.share) {
        navigator.share({
            title: 'Interesting Cat Fact',
            text: text
        }).then(() => {
            showToast('Fact shared successfully!', 'success');
        }).catch((error) => {
            if (error.name !== 'AbortError') {
                copyToClipboard(text);
            }
        });
    } else {
        copyToClipboard(text);
    }
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 */
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Fact copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy fact', 'error');
    });
}

/**
 * Handle get multiple facts
 */
async function handleGetMultipleFacts() {
    const count = parseInt(factCount.value);
    
    hideError();
    
    // Validate count
    if (isNaN(count) || count < 1 || count > 10) {
        showError('Please enter a number between 1 and 10');
        return;
    }
    
    showLoading();
    factsGrid.classList.add('hidden');
    
    try {
        const facts = await CatFactsAPI.getMultipleFacts(count);
        allFacts = facts;
        
        displayMultipleFacts(facts);
        incrementStat('factsViewed', facts.length);
        factsGrid.classList.remove('hidden');
        
    } catch (error) {
        showError(error.message);
        console.error('Multiple facts error:', error);
    } finally {
        hideLoading();
    }
}

/**
 * Display multiple facts
 * @param {Array} facts - Array of fact objects
 */
function displayMultipleFacts(facts) {
    factsGrid.innerHTML = '';
    
    if (!facts || facts.length === 0) {
        factsGrid.innerHTML = '<p class="empty-message">No facts found</p>';
        return;
    }
    
    facts.forEach((fact, index) => {
        if (!CatFactsAPI.validateFact(fact)) return;
        
        const isFavorite = favorites.some(f => f.text === fact.text);
        
        const factItem = document.createElement('div');
        factItem.className = 'fact-item';
        factItem.innerHTML = `
            <div class="fact-item-text">${fact.text}</div>
            <div class="fact-item-actions">
                <button class="action-btn ${isFavorite ? 'active' : ''}" 
                        onclick="toggleFavorite(allFacts[${index}])"
                        title="Add to favorites">
                    ${isFavorite ? '❤️' : '🤍'}
                </button>
            </div>
        `;
        
        factsGrid.appendChild(factItem);
    });
}

/**
 * Handle search
 */
async function handleSearch() {
    const keyword = searchInput.value.trim();
    
    hideError();
    searchResults.classList.add('hidden');
    
    // Validate input
    if (!keyword) {
        showError('Please enter a search keyword');
        return;
    }
    
    // Check for special characters
    if (!/^[a-zA-Z\s]+$/.test(keyword)) {
        showError('Please use only letters and spaces');
        return;
    }
    
    showLoading();
    incrementStat('searchCount');
    
    try {
        const results = await CatFactsAPI.searchFacts(keyword);
        
        displaySearchResults(results, keyword);
        searchResults.classList.remove('hidden');
        
    } catch (error) {
        showError(error.message);
        console.error('Search error:', error);
    } finally {
        hideLoading();
    }
}

/**
 * Display search results
 * @param {Array} results - Search results
 * @param {string} keyword - Search keyword
 */
function displaySearchResults(results, keyword) {
    searchResults.innerHTML = `
        <h3>Found ${results.length} fact${results.length !== 1 ? 's' : ''} containing "${keyword}"</h3>
    `;
    
    results.forEach((fact, index) => {
        if (!CatFactsAPI.validateFact(fact)) return;
        
        const isFavorite = favorites.some(f => f.text === fact.text);
        
        // Highlight keyword in text
        const regex = new RegExp(`(${keyword})`, 'gi');
        const highlightedText = fact.text.replace(regex, '<span class="highlight">$1</span>');
        
        const resultItem = document.createElement('div');
        resultItem.className = 'search-result-item';
        resultItem.innerHTML = `
            <div style="padding-right: 40px;">${highlightedText}</div>
            <div class="fact-item-actions">
                <button class="action-btn ${isFavorite ? 'active' : ''}" 
                        onclick="toggleFavoriteFromSearch(${index}, '${keyword}')"
                        title="Add to favorites">
                    ${isFavorite ? '❤️' : '🤍'}
                </button>
            </div>
        `;
        
        searchResults.appendChild(resultItem);
    });
    
    // Store results for favorite toggle
    window.searchResultsCache = results;
}

/**
 * Handle clear search
 */
function handleClearSearch() {
    searchInput.value = '';
    searchResults.classList.add('hidden');
    searchResults.innerHTML = '';
    hideError();
}

/**
 * Toggle favorite status
 * @param {Object} fact - Fact object
 */
function toggleFavorite(fact) {
    if (!CatFactsAPI.validateFact(fact)) return;
    
    const index = favorites.findIndex(f => f.text === fact.text);
    
    if (index > -1) {
        // Remove from favorites
        favorites.splice(index, 1);
        showToast('Removed from favorites', 'success');
    } else {
        // Add to favorites
        favorites.push(fact);
        showToast('Added to favorites!', 'success');
    }
    
    saveFavorites();
    displayFavorites();
    updateStatsDisplay();
    
    // Refresh current displays
    if (currentFact && currentFact.text === fact.text) {
        displayRandomFact(currentFact);
    }
    if (allFacts.length > 0) {
        displayMultipleFacts(allFacts);
    }
}

/**
 * Toggle favorite from search results
 * @param {number} index - Result index
 * @param {string} keyword - Search keyword
 */
function toggleFavoriteFromSearch(index, keyword) {
    if (window.searchResultsCache && window.searchResultsCache[index]) {
        const fact = window.searchResultsCache[index];
        toggleFavorite(fact);
        
        // Refresh search results to update button state
        displaySearchResults(window.searchResultsCache, keyword);
    }
}

/**
 * Display favorites
 */
function displayFavorites() {
    if (favorites.length === 0) {
        favoritesContainer.innerHTML = '<p class="empty-message">No favorites yet. Start adding some interesting facts!</p>';
        return;
    }
    
    favoritesContainer.innerHTML = '';
    
    favorites.forEach((fact, index) => {
        const favoriteItem = document.createElement('div');
        favoriteItem.className = 'favorite-item';
        favoriteItem.innerHTML = `
            <div class="favorite-item-text">${fact.text}</div>
            <button class="remove-favorite-btn" 
                    onclick="removeFavorite(${index})"
                    title="Remove from favorites">
                ✖
            </button>
        `;
        
        favoritesContainer.appendChild(favoriteItem);
    });
}

/**
 * Remove favorite
 * @param {number} index - Favorite index
 */
function removeFavorite(index) {
    if (index >= 0 && index < favorites.length) {
        favorites.splice(index, 1);
        saveFavorites();
        displayFavorites();
        updateStatsDisplay();
        showToast('Removed from favorites', 'success');
        
        // Refresh displays
        if (currentFact) displayRandomFact(currentFact);
        if (allFacts.length > 0) displayMultipleFacts(allFacts);
    }
}

/**
 * Save favorites to localStorage
 */
function saveFavorites() {
    localStorage.setItem('catFactsFavorites', JSON.stringify(favorites));
}

/**
 * Load favorites from localStorage
 */
function loadFavorites() {
    const saved = localStorage.getItem('catFactsFavorites');
    if (saved) {
        favorites = JSON.parse(saved);
        displayFavorites();
    }
}

/**
 * Save stats to localStorage
 */
function saveStats() {
    localStorage.setItem('catFactsStats', JSON.stringify(stats));
}

/**
 * Load stats from localStorage
 */
function loadStats() {
    const saved = localStorage.getItem('catFactsStats');
    if (saved) {
        stats = JSON.parse(saved);
    }
}

/**
 * Increment stat counter
 * @param {string} stat - Stat name
 * @param {number} amount - Amount to increment
 */
function incrementStat(stat, amount = 1) {
    stats[stat] = (stats[stat] || 0) + amount;
    saveStats();
    updateStatsDisplay();
}

/**
 * Update stats display
 */
function updateStatsDisplay() {
    factsViewedEl.textContent = stats.factsViewed || 0;
    favoriteCountEl.textContent = favorites.length;
    searchCountEl.textContent = stats.searchCount || 0;
}

/**
 * Show error message
 * @param {string} message - Error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    setTimeout(() => hideError(), 5000);
}

/**
 * Hide error message
 */
function hideError() {
    errorMessage.classList.remove('show');
}

/**
 * Show loading indicator
 */
function showLoading() {
    loadingIndicator.classList.remove('hidden');
}

/**
 * Hide loading indicator
 */
function hideLoading() {
    loadingIndicator.classList.add('hidden');
}

/**
 * Show toast notification
 * @param {string} message - Toast message
 * @param {string} type - Toast type (success, error)
 */
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Expose functions globally for inline onclick handlers
window.toggleFavorite = toggleFavorite;
window.toggleFavoriteFromSearch = toggleFavoriteFromSearch;
window.removeFavorite = removeFavorite;
window.allFacts = allFacts;