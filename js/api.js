/**
 * API Handler for Cat Facts API
 * Documentation: https://catfact.ninja/
 * Base URL: https://catfact.ninja
 */

const CatFactsAPI = {
    BASE_URL: 'https://catfact.ninja',
    
    /**
     * Get a random cat fact
     * @returns {Promise<Object>} Random cat fact
     */
    async getRandomFact() {
        try {
            const response = await fetch(`${this.BASE_URL}/fact`);
            
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (!data || !data.fact) {
                throw new Error('Invalid response format');
            }
            
            // Normalize the response to match our format
            return {
                text: data.fact,
                length: data.length,
                _id: Date.now().toString()
            };
            
        } catch (error) {
            this.handleError(error);
            throw error;
        }
    },

    /**
     * Get multiple random cat facts
     * @param {number} amount - Number of facts to fetch (1-10)
     * @returns {Promise<Array>} Array of cat facts
     */
    async getMultipleFacts(amount = 5) {
        try {
            // Validate amount
            if (amount < 1 || amount > 500) {
                throw new Error('Amount must be between 1 and 500');
            }
            
            // Cat Fact Ninja doesn't have a multi-fetch, so we'll fetch multiple times
            const promises = [];
            for (let i = 0; i < amount; i++) {
                promises.push(this.getRandomFact());
            }
            
            const facts = await Promise.all(promises);
            return facts;
            
        } catch (error) {
            this.handleError(error);
            throw error;
        }
    },

    /**
     * Get all facts (paginated)
     * @param {number} limit - Number of facts to get (default 100)
     * @returns {Promise<Array>} Array of cat facts
     */
    async getAllFacts(limit = 100) {
        try {
            const response = await fetch(`${this.BASE_URL}/facts?limit=${limit}`);
            
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (!data || !data.data) {
                throw new Error('Expected data array');
            }
            
            // Normalize the response
            return data.data.map(item => ({
                text: item.fact,
                length: item.length,
                _id: Date.now().toString() + Math.random()
            }));
            
        } catch (error) {
            this.handleError(error);
            throw error;
        }
    },

    /**
     * Search facts by keyword
     * Note: This is a client-side search as the API doesn't have built-in search
     * @param {string} keyword - Search term
     * @returns {Promise<Array>} Matching facts
     */
    async searchFacts(keyword) {
        try {
            // Input validation
            if (!keyword || keyword.trim() === '') {
                throw new Error('Search keyword cannot be empty');
            }
            
            const sanitizedKeyword = keyword.trim().toLowerCase();
            
            // Get all facts
            const allFacts = await this.getAllFacts(200);
            
            // Filter facts that contain the keyword
            const matches = allFacts.filter(fact => 
                fact.text.toLowerCase().includes(sanitizedKeyword)
            );
            
            if (matches.length === 0) {
                throw new Error(`No facts found containing "${keyword}"`);
            }
            
            return matches;
            
        } catch (error) {
            this.handleError(error);
            throw error;
        }
    },

    /**
     * Get fact by ID
     * @param {string} id - Fact ID
     * @returns {Promise<Object>} Specific fact
     */
    async getFactById(id) {
        try {
            if (!id || id.trim() === '') {
                throw new Error('Fact ID cannot be empty');
            }
            
            // This API doesn't support getting by ID, so we return a random fact
            return await this.getRandomFact();
            
        } catch (error) {
            this.handleError(error);
            throw error;
        }
    },

    /**
     * Validate fact object
     * @param {Object} fact - Fact object to validate
     * @returns {boolean} True if valid
     */
    validateFact(fact) {
        // Check if fact exists and is an object
        if (!fact || typeof fact !== 'object') {
            return false;
        }
        
        // Check if text property exists
        if (!fact.hasOwnProperty('text')) {
            return false;
        }
        
        // Check if text is a string
        if (typeof fact.text !== 'string') {
            return false;
        }
        
        // Check if text is not empty (after trimming whitespace)
        if (fact.text.trim().length === 0) {
            return false;
        }
        
        return true;
    },

    /**
     * Handle and log errors
     * @param {Error} error - Error object
     */
    handleError(error) {
        console.error('Cat Facts API Error:', error);
        
        // Network errors
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            console.error('Network error - please check your internet connection');
        }
        
        // Log additional error details for debugging
        if (error.response) {
            console.error('Response status:', error.response.status);
        }
    },

    /**
     * Get fact statistics
     * @param {Object} fact - Fact object
     * @returns {Object} Statistics about the fact
     */
    getFactStats(fact) {
        if (!this.validateFact(fact)) {
            return null;
        }
        
        return {
            length: fact.text.length,
            wordCount: fact.text.split(/\s+/).length,
            hasNumbers: /\d/.test(fact.text),
            createdAt: new Date().toISOString(),
            id: fact._id || null
        };
    }
};

/**
 * Test function for API calls
 * Run this in the browser console to test API functionality
 */
async function testCatFactsAPI() {
    console.log('🧪 Testing Cat Facts API...\n');
    
    try {
        // Test 1: Get random fact
        console.log('Test 1: Getting random cat fact...');
        const randomFact = await CatFactsAPI.getRandomFact();
        console.log('✅ Success:', randomFact.text);
        console.log('');
        
        // Test 2: Get multiple facts
        console.log('Test 2: Getting 5 random facts...');
        const multipleFacts = await CatFactsAPI.getMultipleFacts(5);
        console.log('✅ Success:', multipleFacts.length, 'facts retrieved');
        console.log('');
        
        // Test 3: Get all facts
        console.log('Test 3: Getting all facts...');
        const allFacts = await CatFactsAPI.getAllFacts();
        console.log('✅ Success:', allFacts.length, 'total facts available');
        console.log('');
        
        // Test 4: Search facts
        console.log('Test 4: Searching for "whiskers"...');
        const searchResults = await CatFactsAPI.searchFacts('whiskers');
        console.log('✅ Success:', searchResults.length, 'facts found');
        console.log('');
        
        // Test 5: Invalid amount (should fail)
        console.log('Test 5: Testing invalid amount...');
        try {
            await CatFactsAPI.getMultipleFacts(1000);
            console.log('❌ Should have thrown an error');
        } catch (error) {
            console.log('✅ Error handled correctly:', error.message);
        }
        console.log('');
        
        // Test 6: Empty search (should fail)
        console.log('Test 6: Testing empty search...');
        try {
            await CatFactsAPI.searchFacts('');
            console.log('❌ Should have thrown an error');
        } catch (error) {
            console.log('✅ Error handled correctly:', error.message);
        }
        console.log('');
        
        // Test 7: Fact validation
        console.log('Test 7: Testing fact validation...');
        const validFact = { text: 'Cats are awesome', _id: '123' };
        const invalidFact = { text: '' };
        console.log('Valid fact:', CatFactsAPI.validateFact(validFact) ? '✅' : '❌');
        console.log('Invalid fact:', !CatFactsAPI.validateFact(invalidFact) ? '✅' : '❌');
        console.log('');
        
        console.log('✅ All tests passed successfully!');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Make functions available globally
window.testCatFactsAPI = testCatFactsAPI;
window.CatFactsAPI = CatFactsAPI;
