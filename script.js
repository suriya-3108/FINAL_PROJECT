// Game data
const levels = [
    {
        title: "The Outer Gate",
        hint: "The password is the name of the sun god, often depicted with a sun disk on his head.",
        answer: "RA",
        glyphs: ["𓂀", "𓃒", "𓄿", "𓅓", "𓆑", "𓇋", "𓈖", "𓉐", "𓊹", "𓋹", "𓌃", "𓍑", "𓎡", "𓏏"]
    },
    {
        title: "The Chamber of Anubis",
        hint: "This deity is the god of the dead and embalming, with the head of a jackal.",
        answer: "ANUBIS",
        glyphs: ["𓂀", "𓃒", "𓄿", "𓅓", "𓆑", "𓇋", "𓈖", "𓉐", "𓊹", "𓋹", "𓌃", "𓍑", "𓎡", "𓏏", "𓐍", "𓑓", "𓒃", "𓓂"]
    },
    {
        title: "The Hall of Pharaohs",
        hint: "The famous boy king whose tomb was discovered nearly intact in the Valley of the Kings.",
        answer: "TUTANKHAMUN",
        glyphs: ["𓂀", "𓃒", "𓄿", "𓅓", "𓆑", "𓇋", "𓈖", "𓉐", "𓊹", "𓋹", "𓌃", "𓍑", "𓎡", "𓏏", "𓐍", "𓑓", "𓒃", "𓓂", "𓁹", "𓂧", "𓃭", "𓄟", "𓅬", "𓆣"]
    }
];

// Game state
let currentLevel = 0;
let selectedGlyphs = [];
let passwordSlots = [];
let musicPlaying = false;

// DOM elements
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');
const levelNumber = document.getElementById('level-number');
const levelTitle = document.getElementById('level-title');
const hintText = document.getElementById('hint-text');
const hieroglyphicsContainer = document.getElementById('hieroglyphics');
const passwordInput = document.getElementById('password-input');
const musicControl = document.getElementById('music-control');
const starsContainer = document.getElementById('stars');
const backgroundMusic = document.getElementById('background-music');

// Initialize the game
function initGame() {
    // Create stars
    createStars();
    
    // Set up event listeners
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('check-btn').addEventListener('click', checkPassword);
    document.getElementById('hint-btn').addEventListener('click', showHint);
    document.getElementById('reset-btn').addEventListener('click', resetLevel);
    document.getElementById('restart-btn').addEventListener('click', restartGame);
    musicControl.addEventListener('click', toggleMusic);
    
    // Try to play music (will be muted until user interaction)
    backgroundMusic.volume = 0.3;
    backgroundMusic.play().catch(error => {
        console.log("Audio play failed, will try again after user interaction");
    });
}

// Create starry background
function createStars() {
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        star.style.width = Math.random() * 3 + 'px';
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 5 + 's';
        starsContainer.appendChild(star);
    }
}

// Toggle music on/off
function toggleMusic() {
    if (musicPlaying) {
        backgroundMusic.pause();
        musicControl.textContent = '♪';
        musicPlaying = false;
    } else {
        backgroundMusic.play().catch(error => {
            console.log("Audio play failed:", error);
        });
        musicControl.textContent = '♫';
        musicPlaying = true;
    }
}

// Start the game
function startGame() {
    startScreen.style.opacity = '0';
    startScreen.style.pointerEvents = 'none';
    gameScreen.style.opacity = '1';
    gameScreen.style.pointerEvents = 'auto';
    
    loadLevel(currentLevel);
    
    // Start music if not already playing
    if (!musicPlaying) {
        toggleMusic();
    }
}

// Load a specific level
function loadLevel(levelIndex) {
    const level = levels[levelIndex];
    levelNumber.textContent = levelIndex + 1;
    levelTitle.textContent = level.title;
    hintText.textContent = level.hint;
    
    // Clear previous glyphs and password slots
    hieroglyphicsContainer.innerHTML = '';
    passwordInput.innerHTML = '';
    selectedGlyphs = [];
    passwordSlots = [];
    
    // Create password slots
    for (let i = 0; i < level.answer.length; i++) {
        const slot = document.createElement('div');
        slot.classList.add('password-char');
        slot.dataset.index = i;
        passwordInput.appendChild(slot);
        passwordSlots.push(slot);
    }
    
    // Create hieroglyphics
    const glyphs = [...level.glyphs];
    // Make sure the answer glyphs are included
    for (let i = 0; i < level.answer.length; i++) {
        const randomGlyph = glyphs[Math.floor(Math.random() * glyphs.length)];
        if (!selectedGlyphs.includes(randomGlyph)) {
            selectedGlyphs.push(randomGlyph);
        }
    }
    
    // Fill the rest with random glyphs
    while (selectedGlyphs.length < 12) {
        const randomGlyph = glyphs[Math.floor(Math.random() * glyphs.length)];
        if (!selectedGlyphs.includes(randomGlyph)) {
            selectedGlyphs.push(randomGlyph);
        }
    }
    
    // Shuffle the glyphs
    selectedGlyphs = shuffleArray(selectedGlyphs);
    
    // Display the glyphs
    selectedGlyphs.forEach((glyph, index) => {
        const glyphElement = document.createElement('div');
        glyphElement.classList.add('glyph');
        glyphElement.textContent = glyph;
        glyphElement.dataset.glyph = glyph;
        glyphElement.addEventListener('click', () => selectGlyph(glyphElement));
        hieroglyphicsContainer.appendChild(glyphElement);
    });
}

// Shuffle an array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Select a glyph for the password
function selectGlyph(glyphElement) {
    // Find the first empty password slot
    const emptySlot = passwordSlots.find(slot => !slot.textContent);
    
    if (emptySlot) {
        emptySlot.textContent = glyphElement.textContent;
        emptySlot.dataset.glyph = glyphElement.dataset.glyph;
        
        // Add a slight visual effect
        glyphElement.style.opacity = '0.5';
        glyphElement.style.pointerEvents = 'none';
    }
}

// Check if the password is correct
function checkPassword() {
    const level = levels[currentLevel];
    const userPassword = passwordSlots.map(slot => slot.textContent).join('');
    
    if (userPassword.length !== level.answer.length) {
        alert('Password is incomplete!');
        return;
    }
    
    // Check if the password matches
    if (userPassword === level.answer) {
        // Correct password
        passwordSlots.forEach(slot => slot.classList.add('correct'));
        
        // Play success sound
        playSuccessSound();
        
        // Move to next level or end game
        setTimeout(() => {
            if (currentLevel < levels.length - 1) {
                currentLevel++;
                loadLevel(currentLevel);
            } else {
                // Game completed
                gameScreen.style.opacity = '0';
                gameScreen.style.pointerEvents = 'none';
                endScreen.style.opacity = '1';
                endScreen.style.pointerEvents = 'auto';
            }
        }, 1500);
    } else {
        // Incorrect password
        passwordSlots.forEach(slot => slot.classList.add('incorrect'));
        
        // Play error sound
        playErrorSound();
        
        // Remove incorrect class after animation
        setTimeout(() => {
            passwordSlots.forEach(slot => slot.classList.remove('incorrect'));
        }, 500);
    }
}

// Show hint
function showHint() {
    alert(levels[currentLevel].hint);
}

// Reset the current level
function resetLevel() {
    loadLevel(currentLevel);
}

// Restart the game
function restartGame() {
    currentLevel = 0;
    endScreen.style.opacity = '0';
    endScreen.style.pointerEvents = 'none';
    gameScreen.style.opacity = '1';
    gameScreen.style.pointerEvents = 'auto';
    loadLevel(currentLevel);
}

// Play success sound
function playSuccessSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
    oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
    oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Play error sound
function playErrorSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(220, audioContext.currentTime); // A3
    oscillator.frequency.setValueAtTime(196, audioContext.currentTime + 0.1); // G3
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
}

// Initialize the game when the page loads
window.addEventListener('load', initGame);