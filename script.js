document.addEventListener("DOMContentLoaded", () => {
    // --- DATA ---
    const initialBooks = [
        { id: 1, title: 'The Midnight Library', author: 'Matt Haig', price: 15.99, category: 'Fiction', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1602190253l/52578297.jpg', bestseller: true, latest: true, description: 'A novel about all the choices that go into a life well lived.'},
        { id: 2, title: 'Atomic Habits', author: 'James Clear', price: 19.99, category: 'Self-Help', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1535115320l/40121378._SY475_.jpg', bestseller: true, latest: false, description: 'An easy & proven way to build good habits & break bad ones.' },
        { id: 3, title: 'Dune', author: 'Frank Herbert', price: 25.50, category: 'Sci-Fi', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1434908555l/234225._SY475_.jpg', bestseller: false, latest: false, description: 'A stunning blend of adventure and mysticism, environmentalism and politics.' },
        { id: 4, title: 'Project Hail Mary', author: 'Andy Weir', price: 22.00, category: 'Sci-Fi', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1597695864l/54470455._SY475_.jpg', bestseller: true, latest: true, description: 'A lone astronaut must save the earth from disaster in this cinematic thriller.' },
        { id: 5, title: 'The Silent Patient', author: 'Alex Michaelides', price: 14.75, category: 'Mystery', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1546221296l/40097951._SY475_.jpg', bestseller: false, latest: false, description: 'A shocking psychological thriller of a woman’s act of violence against her husband.' },
        { id: 6, title: 'Educated', author: 'Tara Westover', price: 18.00, category: 'Biography', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1506026634l/35133922._SY475_.jpg', bestseller: true, latest: false, description: 'A memoir about a young girl who, kept out of school, leaves her survivalist family and goes on to earn a PhD from Cambridge University.' },
        { id: 7, title: 'Where the Crawdads Sing', author: 'Delia Owens', price: 17.99, category: 'Fiction', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1524102644l/36809135._SY475_.jpg', bestseller: true, latest: false, description: 'A heartbreaking coming-of-age story and a surprising tale of possible murder.' },
        { id: 8, title: 'The Four Winds', author: 'Kristin Hannah', price: 21.99, category: 'History', img: 'https://i.gr-assets.com/images/S/compressed.photo.goodreads.com/books/1594225916l/53138081._SY475_.jpg', bestseller: false, latest: true, description: 'An epic novel of love and heroism and hope, set during the Great Depression.' },
    ];
    
    // --- CURRENCY CONVERSION ---
    const USD_TO_INR_RATE = 83;
    initialBooks.forEach(book => {
        book.price = book.price * USD_TO_INR_RATE;
    });

    // --- STATE MANAGEMENT ---
    let books = JSON.parse(localStorage.getItem('books')) || initialBooks;
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    let browsingHistory = JSON.parse(localStorage.getItem('browsingHistory')) || [];
    let reviews = JSON.parse(localStorage.getItem('reviews')) || {};

    const saveState = () => {
        localStorage.setItem('books', JSON.stringify(books));
        localStorage.setItem('cart', JSON.stringify(cart));
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        localStorage.setItem('browsingHistory', JSON.stringify(browsingHistory));
        localStorage.setItem('reviews', JSON.stringify(reviews));
    };

    // --- UTILITY & ACTION FUNCTIONS ---
    const getBookById = (id) => books.find(book => book.id === parseInt(id));

    const addToCart = (bookId) => {
        const book = getBookById(bookId);
        if (!book) return;
        const existingItem = cart.find(item => item.id === book.id);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...book, quantity: 1 });
        }
        saveState();
        updateNavCounts();
    };

    const removeFromCart = (bookId) => {
        cart = cart.filter(item => item.id !== parseInt(bookId));
        saveState();
        renderCart();
        updateNavCounts();
    };
    
    const toggleWishlist = (bookId, buttonElement) => {
        const isInWishlist = wishlist.some(item => item.id === bookId);
        if (isInWishlist) {
            wishlist = wishlist.filter(item => item.id !== bookId);
            if(buttonElement) buttonElement.classList.remove('active');
        } else {
            wishlist.push({ id: bookId });
            if(buttonElement) buttonElement.classList.add('active');
        }
        saveState();
        updateNavCounts();
        if (document.getElementById('wishlist-grid')) renderWishlist();
    };
    
    const buyNow = (bookId) => {
        addToCart(bookId);
        window.location.href = 'cart.html';
    };

    const updateNavCounts = () => {
        const cartCount = document.getElementById('nav-cart-count');
        const wishlistCount = document.getElementById('nav-wishlist-count');
        if (cartCount) cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (wishlistCount) wishlistCount.textContent = wishlist.length;
    };

    const addToHistory = (bookId) => {
        if (!browsingHistory.includes(bookId)) {
            browsingHistory.unshift(bookId);
            browsingHistory = browsingHistory.slice(0, 10);
            saveState();
        }
    };
    
    // --- RENDERING FUNCTIONS ---
    const createBookCard = (book) => {
        const isWishlisted = wishlist.some(item => item.id === book.id);
        const card = document.createElement('div');
        card.className = 'book-card';
        card.dataset.id = book.id;
        card.innerHTML = `
            <img src="${book.img}" alt="${book.title}">
            <div class="book-card-content">
                <h3>${book.title}</h3>
                <p class="author">${book.author}</p>
                <p class="price">₹${book.price.toFixed(2)}</p>
                <div class="book-card-actions">
                    <button class="btn" data-action="add-to-cart" data-id="${book.id}">Add to Cart</button>
                    <button class="btn btn-primary" data-action="buy-now" data-id="${book.id}">Buy Now</button>
                    <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" data-action="toggle-wishlist" data-id="${book.id}">❤️</button>
                </div>
            </div>`;
        card.querySelector('img').addEventListener('click', () => showPreviewModal(book.id));
        return card;
    };

    const renderBooks = (container, bookList) => {
        if (!container) return;
        container.innerHTML = '';
        if (bookList.length === 0) {
            container.innerHTML = '<p>No books found matching your criteria.</p>';
            return;
        }
        bookList.forEach(book => container.appendChild(createBookCard(book)));
    };

    const renderCart = () => {
        const container = document.getElementById('cart-container');
        if (!container) return;
        
        if (cart.length === 0) {
            container.innerHTML = '<h2>Your Cart</h2><p>Your cart is empty.</p>';
            return;
        }

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        container.innerHTML = `
            <h2>Your Cart</h2>
            ${cart.map(item => `
                <div class="cart-item">
                    <img src="${item.img}" alt="${item.title}">
                    <div class="cart-item-info">
                        <h3>${item.title}</h3>
                        <p>${item.author}</p>
                        <p>Price: ₹${item.price.toFixed(2)}</p>
                    </div>
                    <div class="cart-item-actions">
                        <input type="number" class="item-quantity" data-id="${item.id}" value="${item.quantity}" min="1">
                        <button class="btn-danger" data-action="remove-from-cart" data-id="${item.id}">Remove</button>
                    </div>
                </div>
            `).join('')}
            <div class="cart-summary">
                <strong>Total: ₹${total.toFixed(2)}</strong>
                <button class="btn btn-primary" data-action="checkout">Buy Now</button>
            </div>`;
    };

    const renderWishlist = () => {
        const grid = document.getElementById('wishlist-grid');
        if (!grid) return;
        if (wishlist.length === 0) {
            grid.innerHTML = '<p>Your wishlist is empty. Add some books!</p>';
            return;
        }
        const wishlistedBooks = wishlist.map(item => getBookById(item.id)).filter(Boolean);
        renderBooks(grid, wishlistedBooks);
    };

    const renderSuggestions = () => {
        const container = document.getElementById('suggested-books-grid');
        const section = document.getElementById('suggested-books');
        if (!container || !section || browsingHistory.length === 0) return;

        const lastViewedId = browsingHistory[0];
        const lastViewedBook = getBookById(lastViewedId);
        if (!lastViewedBook) return;

        const suggestions = books.filter(book =>
            book.id !== lastViewedId && book.category === lastViewedBook.category
        ).slice(0, 4);

        if (suggestions.length > 0) {
            section.classList.remove('hidden');
            renderBooks(container, suggestions);
        }
    };
    
    // --- MODAL & PREVIEW ---
    const showPreviewModal = (bookId) => {
        const book = getBookById(bookId);
        if (!book) return;
        
        addToHistory(bookId);
        const modal = document.getElementById('book-preview-modal');
        const modalBody = document.getElementById('modal-body');
        
        const bookReviews = reviews[book.id] || [];
        modalBody.innerHTML = `
            <div class="modal-body-grid">
                <img src="${book.img}" alt="${book.title}">
                <div>
                    <h2>${book.title}</h2>
                    <p>by ${book.author}</p>
                    <h3>₹${book.price.toFixed(2)}</h3>
                    <p>${book.description}</p>
                    <button class="btn" data-action="add-to-cart" data-id="${book.id}">Add to Cart</button>
                </div>
            </div>
            <div class="modal-reviews">
                <h4>Reviews</h4>
                <div id="review-list">
                    ${bookReviews.length > 0 ? bookReviews.map(r => `
                        <div class="review">
                            <p class="rating">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</p>
                            <strong>${r.name}</strong>
                            <p>${r.comment}</p>
                        </div>
                    `).join('') : '<p>No reviews yet.</p>'}
                </div>
                <form class="review-form" id="reviewForm" data-id="${book.id}">
                    <h5>Leave a Review</h5>
                    <input type="text" id="reviewerName" placeholder="Your Name" required>
                    <select id="reviewerRating" required>
                        <option value="">Select Rating</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                    </select>
                    <textarea id="reviewerComment" placeholder="Your review" required></textarea>
                    <button type="submit" class="btn">Submit Review</button>
                </form>
            </div>
        `;
        modal.style.display = 'block';
    };

    // --- EVENT HANDLERS ---
    const handleFilterAndSort = () => {
        const booksGrid = document.getElementById('books-grid');
        if (!booksGrid) return;

        // Get values from all filters
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const category = document.getElementById('categoryFilter').value;
        const sortOrder = document.getElementById('sortSelect').value;
        const showBestsellers = document.getElementById('bestsellerFilter')?.checked;
        const showLatest = document.getElementById('latestFilter')?.checked;
        const minPrice = parseFloat(document.getElementById('minPriceFilter')?.value) || 0;
        const maxPrice = parseFloat(document.getElementById('maxPriceFilter')?.value) || Infinity;

        // Filter books based on all criteria
        let filteredBooks = books.filter(book => {
            const matchesSearch = (book.title.toLowerCase().includes(searchTerm) || book.author.toLowerCase().includes(searchTerm));
            const matchesCategory = (category === "" || book.category === category);
            const matchesBestseller = !showBestsellers || book.bestseller;
            const matchesLatest = !showLatest || book.latest;
            const matchesPrice = book.price >= minPrice && book.price <= maxPrice;

            return matchesSearch && matchesCategory && matchesBestseller && matchesLatest && matchesPrice;
        });

        // Sort the filtered books
        switch (sortOrder) {
                    case 'price-asc': filteredBooks.sort((a, b) => a.price - b.price); break;
                    case 'price-desc': filteredBooks.sort((a, b) => b.price - a.price); break;
                    case 'title-asc': filteredBooks.sort((a, b) => a.title.localeCompare(b.title)); break;
                    case 'title-desc': filteredBooks.sort((a, b) => b.title.localeCompare(a.title)); break;
                }
        // Filter panel toggle
            const filterToggle = document.getElementById('filterToggle');
            const filterPanel = document.getElementById('filterPanel');
            filterToggle.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent the document click listener from firing immediately
                filterPanel.classList.toggle('open');
            });

            // Close filter panel when clicking outside
            document.addEventListener('click', (e) => {
                if (filterPanel.classList.contains('open') && !filterPanel.contains(e.target) && e.target !== filterToggle) {
                    filterPanel.classList.remove('open');
                }
            });

            // Clear filters button
            document.getElementById('clearFilters').addEventListener('click', () => {
                document.getElementById('searchInput').value = '';
                document.getElementById('categoryFilter').value = '';
                document.getElementById('sortSelect').value = '';
                document.getElementById('minPrice').value = '';
                document.getElementById('maxPrice').value = '';
                handleFilterAndSort();
            });
        

        renderBooks(booksGrid, filteredBooks);
    };

    // Consolidated click handler for buttons
    document.body.addEventListener('click', (e) => {
        if (e.target.matches('.close-button')) {
            document.getElementById('book-preview-modal').style.display = 'none';
            return;
        }

        const button = e.target.closest('button[data-action]');
        if (!button) return;

        const action = button.dataset.action;
        const bookId = button.dataset.id ? parseInt(button.dataset.id) : null;

        switch (action) {
            case 'add-to-cart':
                if (bookId) addToCart(bookId);
                break;
            case 'remove-from-cart':
                if (bookId) removeFromCart(bookId);
                break;
            case 'toggle-wishlist':
                if (bookId) toggleWishlist(bookId, button);
                break;
            case 'buy-now':
                if (bookId) buyNow(bookId);
                break;
            case 'checkout':
                if (cart.length > 0) {
                    alert('Thank you for your purchase! (This is a demo)');
                    cart = [];
                    saveState();
                    if (document.getElementById('cart-container')) renderCart();
                    updateNavCounts();
                } else {
                    alert('Your cart is empty!');
                }
                break;
        }
    });

    // Outside click closes modal
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('book-preview-modal');
        if (e.target === modal) modal.style.display = 'none';
    });

    // Escape key closes modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.getElementById('book-preview-modal').style.display = 'none';
        }
    });

    // Quantity change
    document.body.addEventListener('change', e => {
        if (e.target.matches('.item-quantity')) {
            const bookId = e.target.dataset.id;
            const newQuantity = parseInt(e.target.value);
            const cartItem = cart.find(item => item.id === parseInt(bookId));
            if (cartItem && newQuantity > 0) {
                cartItem.quantity = newQuantity;
                saveState();
                renderCart();
                updateNavCounts();
            }
        }
    });

    // Submit forms
    document.body.addEventListener('submit', e => {
        if (e.target.matches('#reviewForm')) {
            e.preventDefault();
            const bookId = e.target.dataset.id;
            const name = document.getElementById('reviewerName').value;
            const rating = parseInt(document.getElementById('reviewerRating').value);
            const comment = document.getElementById('reviewerComment').value;

            if (!reviews[bookId]) reviews[bookId] = [];
            reviews[bookId].push({ name, rating, comment });
            
            saveState();
            showPreviewModal(bookId);
        }

        if (e.target.matches('#contactForm')) {
            e.preventDefault();
            const formStatus = document.getElementById('formStatus');
            formStatus.textContent = 'Thank you for your message!';
            formStatus.className = 'status success';
            e.target.reset();
            setTimeout(() => formStatus.textContent = '', 3000);
        }

        if (e.target.matches('#addBookForm')) {
            e.preventDefault();
            const newBook = {
                id: Date.now(),
                title: e.target.title.value,
                author: e.target.author.value,
                price: parseFloat(e.target.price.value),
                category: e.target.category.value,
                img: e.target.img.value,
                description: e.target.description.value,
                bestseller: e.target.bestseller.checked,
                latest: e.target.latest.checked
            };
            books.push(newBook);
            saveState();
            renderAdminTable();
            e.target.reset();
        }
    });

    // --- ADMIN PANEL FUNCTIONS ---
    const renderAdminTable = () => {
        const tbody = document.querySelector('#adminBookTable tbody');
        if (!tbody) return;
        tbody.innerHTML = books.map(book => `
            <tr>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>₹${book.price.toFixed(2)}</td>
                <td>${book.category}</td>
                <td><button class="btn-danger admin-remove" data-id="${book.id}">Remove</button></td>
            </tr>
        `).join('');
    };
    
    document.querySelector('#adminBookTable')?.addEventListener('click', e => {
        if (e.target.matches('.admin-remove')) {
            const bookId = e.target.dataset.id;
            if (confirm('Are you sure you want to delete this book?')) {
                books = books.filter(book => book.id !== parseInt(bookId));
                saveState();
                renderAdminTable();
            }
        }
    });


    

    // --- INITIALIZATION ---
    const initPage = () => {
        updateNavCounts();
        const path = window.location.pathname.split("/").pop();

        if (path === 'index.html' || path === '') {
            renderBooks(document.getElementById('latest-books-grid'), books.filter(b => b.latest).slice(0, 4));
            renderBooks(document.getElementById('bestsellers-grid'), books.filter(b => b.bestseller).slice(0, 4));
            renderSuggestions();
        }
        
        if (path === 'books.html') {
            const categoryFilter = document.getElementById('categoryFilter');
            const categories = [...new Set(books.map(b => b.category))];
            categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat;
                option.textContent = cat;
                categoryFilter.appendChild(option);
            });
            
            // Add all filter element IDs to the event listener setup
            const filterElements = [
                'searchInput', 'categoryFilter', 'sortSelect', 
                'bestsellerFilter', 'latestFilter', 'minPriceFilter', 'maxPriceFilter'
            ];
            filterElements.forEach(id => 
                document.getElementById(id)?.addEventListener('input', handleFilterAndSort)
            );

            handleFilterAndSort(); // Initial render
        }

        if (path === 'cart.html') {
            renderCart();
        }

        if (path === 'wishlist.html') {
            renderWishlist();
        }

        if (path === 'admin.html') {
            renderAdminTable();
        }
    };

    
    initPage();

    
});