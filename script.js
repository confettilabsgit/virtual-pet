const pet = document.getElementById('pet');
const speechBubble = document.getElementById('speechBubble');
const speechText = document.getElementById('speechText');
const heartsContainer = document.getElementById('hearts');
const moodDisplay = document.getElementById('mood');

let petState = 'needy'; // needy, happy, relaxed
let squeakTimeout;
let relaxTimeout;

// Sound effects (simple beep using Web Audio API)
function playSqueak() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playHappySound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 600;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    // Play a quick happy chirp
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.frequency.linearRampToValueAtTime(800, audioContext.currentTime + 0.1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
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

// Pet wants attention (squeaks)
function startSqueaking() {
    if (petState !== 'needy') return;
    
    pet.classList.add('squeaking');
    playSqueak();
    showSpeech('Pet me! 🥺');
    moodDisplay.textContent = 'Needy';
    
    // Squeak every 3 seconds until petted
    squeakTimeout = setTimeout(() => {
        if (petState === 'needy') {
            playSqueak();
            startSqueaking();
        }
    }, 3000);
}

// Pet is happy (just got petted)
function makeHappy() {
    clearTimeout(squeakTimeout);
    clearTimeout(relaxTimeout);
    
    petState = 'happy';
    pet.classList.remove('squeaking', 'relaxed');
    pet.classList.add('happy');
    
    playHappySound();
    showSpeech('Yay! 💖');
    moodDisplay.textContent = 'Happy!';
    
    // Create multiple hearts
    for (let i = 0; i < 5; i++) {
        setTimeout(() => createHeart(), i * 100);
    }
    
    // After happy, become relaxed
    setTimeout(() => {
        petState = 'relaxed';
        pet.classList.remove('happy');
        pet.classList.add('relaxed');
        showSpeech('Zzz... 😌');
        moodDisplay.textContent = 'Relaxed';
        
        // After being relaxed for a while, get needy again
        relaxTimeout = setTimeout(() => {
            petState = 'needy';
            pet.classList.remove('relaxed');
            startSqueaking();
        }, 10000); // 10 seconds of relaxation
        
    }, 2000);
}

// Click to pet
pet.addEventListener('click', () => {
    if (petState === 'needy' || petState === 'relaxed') {
        makeHappy();
    }
});

// Start the cycle
setTimeout(startSqueaking, 1000);
