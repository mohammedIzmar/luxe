// ===== REVIEWS MODULE =====

// Initialize reviews on page load
function initializeReviews() {
    renderReviews();
}

// Render reviews to the page
function renderReviews() {
    const grid = document.getElementById('reviewsGrid');
    if (!grid) return;

    grid.innerHTML = reviews.map(review => `
        <div class="review-card">
            <div class="review-stars">
                ${[...Array(review.rating)].map(() => '<span class="star">★</span>').join('')}
                ${[...Array(5 - review.rating)].map(() => '<span style="color: #ddd;">★</span>').join('')}
            </div>
            <p class="review-text">"${review.text}"</p>
            <div class="review-author">
                <div class="review-avatar">${review.author.charAt(0)}</div>
                <div class="review-author-info">
                    <h4>${review.author}</h4>
                    <p>${review.role}</p>
                </div>
            </div>
        </div>
    `).join('');

    // Add smooth animation
    const cards = grid.querySelectorAll('.review-card');
    cards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.5s ease-out ${index * 0.1}s forwards`;
        card.style.opacity = '0';
    });
}

// Get reviews by rating
function getReviewsByRating(rating) {
    return reviews.filter(r => r.rating === rating);
}

// Get average rating
function getAverageRating() {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return (total / reviews.length).toFixed(1);
}

// Get review statistics
function getReviewStats() {
    return {
        total: reviews.length,
        average: getAverageRating(),
        fiveStar: reviews.filter(r => r.rating === 5).length,
        fourStar: reviews.filter(r => r.rating === 4).length,
        threeStar: reviews.filter(r => r.rating === 3).length,
        twoStar: reviews.filter(r => r.rating === 2).length,
        oneStar: reviews.filter(r => r.rating === 1).length
    };
}

// Sort reviews
function sortReviews(sortBy) {
    let sorted = [...reviews];

    switch(sortBy) {
        case 'rating-high':
            sorted.sort((a, b) => b.rating - a.rating);
            break;
        case 'rating-low':
            sorted.sort((a, b) => a.rating - b.rating);
            break;
        case 'newest':
            // Keep original order (newest first)
            sorted = [...reviews];
            break;
        default:
            sorted = [...reviews];
    }

    return sorted;
}

// Display review statistics
function displayReviewStats() {
    const stats = getReviewStats();
    return `
        <div style="text-align: center; padding: 20px; margin-bottom: 30px;">
            <div style="font-size: 36px; font-weight: bold; color: var(--primary);">${stats.average}</div>
            <div style="color: var(--text-light);">Average Rating (${stats.total} reviews)</div>
        </div>
    `;
}