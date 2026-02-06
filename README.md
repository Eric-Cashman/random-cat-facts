## Cat Facts Explorer
A web application that integrates with the Cat Facts API to display fascinating facts about cats, with features for searching, favoriting, and exploring multiple facts at once.

## Project Overview
This project is an API integration assignment that demonstrates how to work with third-party APIs, handle asynchronous operations, implement error handling, and create an interactive user interface.
Live Demo: [Add your GitHub Pages link here after deployment]

🎯 API Used
Cat Facts API

URL: https://catfact.ninja
Documentation: https://catfact.ninja/
Authentication: None required
Rate Limiting: None

Why This API?
I chose the Cat Facts API for several reasons:

No Authentication Required: Simplifies development and deployment
Rich Dataset: Access to hundreds of interesting cat facts
Multiple Endpoints: Supports various operations (random, multiple, all facts)
Reliable: Well-maintained with good uptime
Educational Content: Facts are interesting and shareable
No Rate Limits: Perfect for testing and development
CORS Enabled: Works directly from the browser

✨ Features
Core Features

🎲 Random Cat Facts: Get a random fascinating fact about cats
📚 Multiple Facts: Fetch 1-10 facts at once
🔍 Search Functionality: Search facts by keyword
❤️ Favorites System: Save and manage your favorite facts
📤 Share Facts: Share facts via Web Share API or clipboard
📊 Statistics Tracking: View facts viewed, searches made, and favorites count

Technical Features

✅ Comprehensive error handling
✅ Input validation
✅ Loading indicators
✅ Responsive design (mobile-friendly)
✅ LocalStorage for data persistence
✅ Toast notifications
✅ Keyword highlighting in search results
✅ Clean, modular code structure

🛠️ Technologies Used

HTML5 - Structure and semantics
CSS3 - Styling, animations, and responsive design
Vanilla JavaScript - Application logic and API integration
Cat Facts API - Data source
LocalStorage - Data persistence (favorites and stats)
Web Share API - Native sharing functionality

📁 Project Structure
cat-facts-explorer/
├── index.html              # Main HTML file
├── css/
│   └── style.css          # All styling
├── js/
│   ├── api.js             # API integration logic
│   └── app.js             # Application logic
├── tests/
│   └── tests.html         # Test cases page
├── README.md              # This file
├── .gitignore             # Git ignore file
└── QUICK_START.md         # Quick start guide

🚀 How to Run
Option 1: Direct File Opening

Download or clone this repository
Open index.html in your web browser
Start exploring cat facts!

Option 2: Using Live Server (Recommended)

Install Live Server extension in VS Code
Right-click on index.html
Select "Open with Live Server"

Option 3: Using Python
bash# Python 3
python -m http.server 8000

# Then open http://localhost:8000 in your browser
Option 4: Using Node.js
bashnpx serve
# Then open the URL shown in terminal

📖 How to Use
Getting Random Facts

Click the "🎲 Get Random Fact" button
A random cat fact will be displayed
Click the heart icon (🤍) to add to favorites
Click "📤 Share Fact" to share via native sharing or copy to clipboard

Exploring Multiple Facts

Use the number input to select how many facts you want (1-10)
Click "📚 Get Facts"
View all facts in a grid layout
Click the heart icon on any fact to add to favorites

Searching Facts

Enter a keyword in the search box (e.g., "whiskers", "sleep", "purr")
Click "🔍 Search" or press Enter
View all matching facts with the keyword highlighted
Click "✖ Clear" to reset the search

Managing Favorites

Saved favorites appear in the "❤️ Favorite Facts" section
Click the ✖ button to remove a favorite
Favorites are saved automatically using localStorage
Favorites persist across browser sessions

Viewing Statistics

Facts Viewed: Total number of facts you've viewed
Favorites Saved: Number of facts in your favorites
Searches Made: Total number of searches performed

🧪 Test Cases
Normal Test Cases (4)
Test 1: Get Random Cat Fact ✅

Description: Fetch a single random cat fact
Expected: Returns fact object with text property
Result: PASS

Test 2: Get Multiple Cat Facts ✅

Description: Fetch 5 random facts at once
Expected: Returns array of exactly 5 fact objects
Result: PASS

Test 3: Get All Facts ✅

Description: Retrieve all available facts from database
Expected: Returns array with 100+ facts
Result: PASS

Test 4: Search Facts by Keyword ✅

Description: Search for facts containing "whiskers"
Expected: Returns array of matching facts
Result: PASS

Edge Test Cases (4)
Test 5: Invalid Amount Parameter ✅

Description: Request 1000 facts (exceeds max of 500)
Expected: Throws error "Amount must be between 1 and 500"
Result: PASS

Test 6: Empty Search Keyword ✅

Description: Attempt search with empty string
Expected: Throws validation error "Search keyword cannot be empty"
Result: PASS

Test 7: Search with No Results ✅

Description: Search for non-existent keyword
Expected: Throws error indicating no facts found
Result: PASS

Test 8: Fact Validation ✅

Description: Test validation function with valid and invalid data
Expected: Correctly identifies valid and invalid facts
Result: PASS

Running Tests

Open tests/tests.html in your browser
Click "▶️ Run All Tests" button
View results for each test case (all 8 should pass)
Check browser console (F12) for detailed output

All tests pass: 8/8 ✅
💡 Challenges Encountered
1. API Response Format Inconsistency
Problem: The API returns different formats based on the amount parameter (single object vs array).
Solution:
javascript// Check if response is single object or array
if (amount === 1) {
    return [data]; // Wrap single object in array for consistency
}
2. Client-Side Search Implementation
Problem: The Cat Facts API doesn't have a built-in search endpoint.
Solution:

Fetch all facts using /facts endpoint
Implement client-side filtering using JavaScript
Cache results to minimize API calls

3. Fact Duplication in Favorites
Problem: Users could add the same fact multiple times.
Solution:
javascriptconst index = favorites.findIndex(f => f.text === fact.text);
if (index === -1) {
    favorites.push(fact); // Only add if not already in favorites
}
4. LocalStorage Data Persistence
Problem: Needed to save favorites and stats across sessions without a backend.
Solution:

Used localStorage to save favorites and statistics
Implemented save/load functions for data persistence
Added JSON serialization for complex objects

5. Error Handling for Network Issues
Problem: API calls could fail due to network issues or server problems.
Solution:

Implemented comprehensive try-catch blocks
Created specific error messages for different scenarios
Added loading indicators and user-friendly error displays

6. Responsive Design
Problem: Layout needed to work on all screen sizes.
Solution:

Used CSS Grid and Flexbox for flexible layouts
Implemented media queries for mobile devices
Tested on multiple screen sizes

🔄 API Endpoints Used
javascript// Get random fact
GET https://catfact.ninja/fact

// Get all facts (paginated)
GET https://catfact.ninja/facts?limit={limit}

📄 License
This project is created for educational purposes as part of an API integration assignment.

Author
Eric Cashman

GitHub: @Eric-Cashman

🙏 Acknowledgments

Cat Facts API by Alex Wohlbruck
[AD311] - API Integration Assignment

Made with ❤️ for cats 