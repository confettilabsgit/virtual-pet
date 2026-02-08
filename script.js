const pet = document.getElementById('pet');
const speechBubble = document.getElementById('speechBubble');
const speechText = document.getElementById('speechText');
const heartsContainer = document.getElementById('hearts');
const moodDisplay = document.getElementById('mood');

const happinessBar = document.getElementById('happinessBar');
const hungerBar = document.getElementById('hungerBar');
const energyBar = document.getElementById('energyBar');

const petBtn = document.getElementById('petBtn');
const feedBtn = document.getElementById('feedBtn');
const sleepBtn = document.getElementById('sleepBtn');

// Pet stats (0-100)
let stats = {
    happiness: 80,
    hunger: 50,
    energy: 100
};

let petState = 'idle'; // idle, happy, eating, sleeping, needy
let isAsleep = false;

// Update stat bars
function updateBars() {
    happinessBar.style.width = Math.max(0, stats.happiness) + '%';
    hungerBar.style.width = Math.max(0, 100 - stats.hunger) + '%'; // Inverted - full bar = not hungry
    energyBar.style.width = Math.max(0, stats.energy) + '%';
}

// Sound effects
function playSound(frequency, duration = 0.1) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    } catch (e) {
        console.log('Audio not available');
    }
}

function playSqueak() {
    playSound(800, 0.1);
}

function playHappySound() {
    playSound(600, 0.1);
    setTimeout(() => playSound(800, 0.1), 100);
}

function playEatSound() {
    playSound(400, 0.15);
}

function playSleepSound() {
    playSound(300, 0.3);
}

// Create floating hearts
function createHeart() {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.textContent = '💕';
    heart.style.left = Math.random() * 200 + 50 + 'px';
    heart.style.top = '100px';
    heartsContainer.appendChild(heart);
    
    setTimeout(() => heart.remove(), 2000);
}

// Show speech bubble
function showSpeech(text) {
    speechText.textContent = text;
    speechBubble.classList.add('show');
    
    setTimeout(() => {
        speechBubble.classList.remove('show');
    }, 2000);
}

// Update mood based on stats
function updateMood() {
    const avgStat = (stats.happiness + (100 - stats.hunger) + stats.energy) / 3;
    
    if (isAsleep) {
        moodDisplay.textContent = 'Sleeping 😴';
        return;
    }
    
    if (stats.hunger > 80) {
        moodDisplay.textContent = 'Starving! 😭';
        pet.classList.add('sad');
    } else if (stats.energy < 20) {
        moodDisplay.textContent = 'Exhausted 😴';
    } else if (stats.happiness < 30) {
        moodDisplay.textContent = 'Sad 😢';
        pet.classList.add('sad');
    } else if (avgStat > 70) {
        moodDisplay.textContent = 'Happy! 😊';
        pet.classList.remove('sad');
    } else if (avgStat > 40) {
        moodDisplay.textContent = 'Okay 😐';
        pet.classList.remove('sad');
    } else {
        moodDisplay.textContent = 'Unhappy 😟';
    }
}

// Pet action
function petPet() {
    if (isAsleep) {
        showSpeech('Zzz... 😴');
        return;
    }
    
    pet.classList.add('happy');
    playHappySound();
    showSpeech('Yay! 💖');
    
    stats.happiness = Math.min(100, stats.happiness + 15);
    stats.energy = Math.max(0, stats.energy - 5);
    
    // Create hearts
    for (let i = 0; i < 3; i++) {
        setTimeout(() => createHeart(), i * 100);
    }
    
    updateBars();
    updateMood();
    
    setTimeout(() => {
        pet.classList.remove('happy');
    }, 600);
}

// Feed action
function feedPet() {
    if (isAsleep) {
        showSpeech('Zzz... 😴');
        return;
    }
    
    if (stats.hunger < 20) {
        showSpeech("I'm full! 🤤");
        return;
    }
    
    pet.classList.add('eating');
    playEatSound();
    showSpeech('Nom nom! 😋');
    
    stats.hunger = Math.max(0, stats.hunger - 30);
    stats.happiness = Math.min(100, stats.happiness + 10);
    
    updateBars();
    updateMood();
    
    setTimeout(() => {
        pet.classList.remove('eating');
    }, 1500);
}

// Sleep action
function putToSleep() {
    if (isAsleep) {
        // Wake up
        isAsleep = false;
        pet.classList.remove('sleeping');
        showSpeech('Good morning! 🌞');
        sleepBtn.innerHTML = '<span class="btn-icon">💤</span><span>Sleep</span>';
        updateMood();
    } else {
        // Go to sleep
        isAsleep = true;
        pet.classList.add('sleeping');
        pet.classList.remove('squeaking', 'happy', 'sad');
        playSleepSound();
        showSpeech('Goodnight! 😴');
        sleepBtn.innerHTML = '<span class="btn-icon">☀️</span><span>Wake</span>';
        updateMood();
    }
}

// Automatic stat decay
function updateStats() {
    if (!isAsleep) {
        // Stats decrease over time when awake
        stats.hunger = Math.min(100, stats.hunger + 0.5);
        stats.energy = Math.max(0, stats.energy - 0.3);
        stats.happiness = Math.max(0, stats.happiness - 0.2);
    } else {
        // Recover energy while sleeping
        stats.energy = Math.min(100, stats.energy + 1);
    }
    
    updateBars();
    updateMood();
    checkNeeds();
}

// Check if pet needs something
function checkNeeds() {
    if (isAsleep) return;
    
    if (stats.hunger > 70 && Math.random() < 0.3) {
        pet.classList.add('squeaking');
        showSpeech("I'm hungry! 🍕");
        playSqueak();
        setTimeout(() => pet.classList.remove('squeaking'), 1000);
    } else if (stats.energy < 30 && Math.random() < 0.2) {
        pet.classList.add('squeaking');
        showSpeech("I'm tired... 😴");
        playSqueak();
        setTimeout(() => pet.classList.remove('squeaking'), 1000);
    } else if (stats.happiness < 40 && Math.random() < 0.2) {
        pet.classList.add('squeaking');
        showSpeech("Pet me! 🥺");
        playSqueak();
        setTimeout(() => pet.classList.remove('squeaking'), 1000);
    }
}

// Event listeners
petBtn.addEventListener('click', petPet);
feedBtn.addEventListener('click', feedPet);
sleepBtn.addEventListener('click', putToSleep);

// Click pet directly too
pet.addEventListener('click', petPet);

// Update stats every 2 seconds
setInterval(updateStats, 2000);

// Check needs every 8 seconds
setInterval(checkNeeds, 8000);

// Initial update
updateBars();
updateMood();

// Welcome message
setTimeout(() => {
    showSpeech('Hi! Take care of me! 💖');
}, 1000);
