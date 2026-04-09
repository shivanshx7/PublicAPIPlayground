/**
 * Public API Playground
 * Main application logic for fetching and displaying data from various public APIs.
 */

// Helper function to update UI states (loading, error, content)
function setUIState(appName, state) {
    const loadingEl = document.getElementById(`${appName}-loading`);
    const errorEl = document.getElementById(`${appName}-error`);
    const contentEl = document.getElementById(`${appName}-content`);

    // Hide all first
    loadingEl.classList.add('hidden');
    errorEl.classList.add('hidden');
    contentEl.classList.add('hidden');

    // Show requested state
    if (state === 'loading') {
        loadingEl.classList.remove('hidden');
    } else if (state === 'error') {
        errorEl.classList.remove('hidden');
    } else if (state === 'content') {
        contentEl.classList.remove('hidden');
    }
}

// Helper to show toast notifications
function showToast(message) {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-check-circle"></i> <span>${message}</span>`;
    
    toastContainer.appendChild(toast);
    
    // Remove toast after animation completes (3 seconds)
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ============================================
// 1. Dog Finder API
// Endpoint: https://dog.ceo/api/breeds/image/random
// ============================================

let currentDogUrl = '';

async function fetchDog() {
    setUIState('dog', 'loading');
    
    try {
        const response = await fetch('https://dog.ceo/api/breeds/image/random');
        if (!response.ok) throw new Error('Failed to fetch dog image');
        
        const data = await response.json();
        currentDogUrl = data.message;
        
        // Parse breed from URL
        // URL format is typically: https://images.dog.ceo/breeds/hound-afghan/n02085465_1876.jpg
        const urlParts = currentDogUrl.split('/');
        const breedIndex = urlParts.indexOf('breeds') + 1;
        let breedName = urlParts[breedIndex] || 'Unknown';
        
        // Clean up breed name (e.g., "hound-afghan" -> "Afghan Hound")
        if (breedName !== 'Unknown') {
            breedName = breedName.split('-').reverse().map(word => 
                word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ');
        }
        
        // Update DOM
        const imgEl = document.getElementById('dog-image');
        // Wait for image to load before showing content to prevent layout jumps
        imgEl.onload = () => {
            document.getElementById('dog-breed').textContent = breedName;
            setUIState('dog', 'content');
        };
        
        // Fallback if image fails to load
        imgEl.onerror = () => {
            setUIState('dog', 'error');
        };
        
        imgEl.src = currentDogUrl;
        
    } catch (error) {
        console.error('Error fetching dog:', error);
        setUIState('dog', 'error');
    }
}

function copyDogUrl() {
    if (!currentDogUrl) return;
    
    navigator.clipboard.writeText(currentDogUrl).then(() => {
        showToast('Image URL copied to clipboard!');
    }).catch(err => {
        console.error('Could not copy text: ', err);
    });
}

// ============================================
// 2. Joke Generator API
// Endpoint: https://official-joke-api.appspot.com/random_joke
// ============================================

async function fetchJoke() {
    setUIState('joke', 'loading');
    
    try {
        const response = await fetch('https://official-joke-api.appspot.com/random_joke');
        if (!response.ok) throw new Error('Failed to fetch joke');
        
        const data = await response.json();
        
        // Update DOM
        document.getElementById('joke-setup').textContent = data.setup;
        document.getElementById('joke-punchline').textContent = data.punchline;
        
        setUIState('joke', 'content');
    } catch (error) {
        console.error('Error fetching joke:', error);
        setUIState('joke', 'error');
    }
}

// ============================================
// 3. Random User Profile API
// Endpoint: https://randomuser.me/api/
// ============================================

async function fetchUser() {
    setUIState('user', 'loading');
    
    try {
        const response = await fetch('https://randomuser.me/api/');
        if (!response.ok) throw new Error('Failed to fetch user');
        
        const data = await response.json();
        const user = data.results[0];
        
        const fullName = `${user.name.first} ${user.name.last}`;
        
        // Update DOM
        const imgEl = document.getElementById('user-image');
        imgEl.onload = () => {
            document.getElementById('user-name').textContent = fullName;
            document.getElementById('user-email').textContent = user.email;
            document.getElementById('user-country').textContent = user.location.country;
            document.getElementById('user-age').textContent = user.dob.age;
            document.getElementById('user-phone').textContent = user.phone;
            setUIState('user', 'content');
        };
        
        imgEl.onerror = () => {
            setUIState('user', 'error');
        };
        
        imgEl.src = user.picture.large;
        
    } catch (error) {
        console.error('Error fetching user:', error);
        setUIState('user', 'error');
    }
}

// ============================================
// 4. JSONPlaceholder API
// Endpoint: https://jsonplaceholder.typicode.com/posts/{id}
// ============================================

async function fetchPost() {
    setUIState('post', 'loading');
    
    try {
        // Fetch a random post from 1 to 100
        const randomPostId = Math.floor(Math.random() * 100) + 1;
        const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${randomPostId}`);
        
        if (!response.ok) throw new Error('Failed to fetch post');
        
        const data = await response.json();
        
        // Update DOM
        document.getElementById('post-title').textContent = data.title;
        document.getElementById('post-body').textContent = data.body;
        
        setUIState('post', 'content');
    } catch (error) {
        console.error('Error fetching post:', error);
        setUIState('post', 'error');
    }
}

// ============================================
// Initialization & Event Listeners
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Attach event listeners to buttons
    document.getElementById('btn-get-dog').addEventListener('click', fetchDog);
    document.getElementById('btn-copy-dog-url').addEventListener('click', copyDogUrl);
    
    document.getElementById('btn-get-joke').addEventListener('click', fetchJoke);
    document.getElementById('btn-next-joke').addEventListener('click', fetchJoke); // Acts same as get joke
    
    document.getElementById('btn-get-user').addEventListener('click', fetchUser);
    
    document.getElementById('btn-get-post').addEventListener('click', fetchPost);
    
    // Initial fetch to populate the layout with initial data
    fetchDog();
    fetchJoke();
    fetchUser();
    fetchPost();
});
