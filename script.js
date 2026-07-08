const musicList = [
    {
        title: "I Wanna Be Yours",
        artist: "Arctic Monkeys",
        img: "https://images.unsplash.com/photo-1493225457124-a1a2a5956093?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5f/37/be/5f37be34-5729-45b4-8ed1-5b7bd70b8a68/mzaf_17466306567367397119.plus.aac.p.m4a"
    },
    {
        title: "Dandelions",
        artist: "Ruth B.",
        img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/bc/5a/88/bc5a881d-dc44-fc7f-92fd-376680957969/mzaf_10218454983981161930.plus.aac.p.m4a"
    },
    {
        title: "Perfect",
        artist: "Ed Sheeran",
        img: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/c7/ba/bc/c7babc66-f598-aaa6-bcf6-307281795817/mzaf_16337361235117168274.plus.aac.p.m4a"
    },
    {
        title: "Until I Found You",
        artist: "Stephen Sanchez",
        img: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/53/82/c1/5382c1d4-ddba-aa2b-90df-57268895fac9/mzaf_8926201202931541051.plus.aac.p.m4a"
    },
    {
        title: "Shape of You",
        artist: "Ed Sheeran",
        img: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
        src: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/44/c7/4f/44c74f0d-72dc-6143-d4d0-ba14d661ca0d/mzaf_9566898362556366703.plus.aac.p.m4a"
    }
];

// --- DOM Elements ---
const mainAudio = document.getElementById("main-audio");
const playPauseBtn = document.getElementById("play-pause-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const repeatBtn = document.getElementById("repeat-btn");

const coverImg = document.getElementById("cover");
const titleElem = document.getElementById("title");
const artistElem = document.getElementById("artist");

const progressArea = document.getElementById("progress-area");
const progressBar = document.getElementById("progress-bar");
const currentTimeElem = document.getElementById("current-time");
const durationElem = document.getElementById("duration");

const volumeSlider = document.getElementById("volume-slider");
const muteBtn = document.getElementById("mute-btn");
const volumeIcon = document.getElementById("volume-icon");

const playlistElem = document.getElementById("playlist");
const songCountElem = document.getElementById("song-count");
const playlistToggleBtn = document.getElementById("playlist-toggle-btn");
const playlistPanel = document.getElementById("playlist-panel");

const notification = document.getElementById("notification");
const loadingSpinner = document.getElementById("loading-spinner");
const artworkContainer = document.querySelector(".artwork-container");

// --- State Variables ---
let musicIndex = parseInt(localStorage.getItem("musicIndex")) || 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let isMuted = localStorage.getItem("isMuted") === "true";
let volumeLevel = localStorage.getItem("volumeLevel") !== null ? parseFloat(localStorage.getItem("volumeLevel")) : 1.0;

// Update if musicIndex is out of bounds
if (musicIndex >= musicList.length || musicIndex < 0) musicIndex = 0;

// Initialize
window.addEventListener("load", () => {
    loadMusic(musicIndex);
    renderPlaylist();
    updateVolumeUI();
    songCountElem.textContent = `${musicList.length} songs`;
});

// Load music function
function loadMusic(index) {
    const song = musicList[index];
    titleElem.textContent = song.title;
    artistElem.textContent = song.artist;
    coverImg.src = song.img;
    mainAudio.src = song.src;
    
    // Save to local storage
    localStorage.setItem("musicIndex", index);
    
    // Update active class in playlist
    updatePlaylistActiveItem();
}

// Play Music
function playMusic() {
    isPlaying = true;
    artworkContainer.classList.add("playing");
    playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    
    // Show loading spinner until ready
    if(mainAudio.readyState < 3) {
        loadingSpinner.classList.add("active");
    }
    
    mainAudio.play().then(() => {
        loadingSpinner.classList.remove("active");
    }).catch(error => {
        loadingSpinner.classList.remove("active");
        showNotification("Audio loading..."); // Often blocked by autoplay policy until user interacts
    });
}

// Pause Music
function pauseMusic() {
    isPlaying = false;
    artworkContainer.classList.remove("playing");
    playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    mainAudio.pause();
}

// Play/Pause toggle
playPauseBtn.addEventListener("click", () => {
    isPlaying ? pauseMusic() : playMusic();
});

// Next Music
function nextMusic() {
    if (isShuffle) {
        let randIndex = Math.floor(Math.random() * musicList.length);
        while (randIndex === musicIndex && musicList.length > 1) {
            randIndex = Math.floor(Math.random() * musicList.length);
        }
        musicIndex = randIndex;
    } else {
        musicIndex = (musicIndex + 1) % musicList.length;
    }
    loadMusic(musicIndex);
    if (isPlaying) playMusic();
}

// Prev Music
function prevMusic() {
    if (isShuffle) {
        let randIndex = Math.floor(Math.random() * musicList.length);
        musicIndex = randIndex;
    } else {
        musicIndex = (musicIndex - 1 + musicList.length) % musicList.length;
    }
    loadMusic(musicIndex);
    if (isPlaying) playMusic();
}

nextBtn.addEventListener("click", nextMusic);
prevBtn.addEventListener("click", prevMusic);

// Update Progress bar
mainAudio.addEventListener("timeupdate", (e) => {
    const currentTime = e.target.currentTime;
    const duration = e.target.duration;
    
    if (duration) {
        let progressWidth = (currentTime / duration) * 100;
        progressBar.style.width = `${progressWidth}%`;

        // Update current time text
        currentTimeElem.textContent = formatTime(currentTime);
        // Update duration text (just in case it wasn't loaded)
        durationElem.textContent = formatTime(duration);
    }
});

// Loaded data event
mainAudio.addEventListener("loadeddata", () => {
    durationElem.textContent = formatTime(mainAudio.duration);
    loadingSpinner.classList.remove("active");
});

// Error handling
mainAudio.addEventListener("error", () => {
    loadingSpinner.classList.remove("active");
    showNotification("Error loading audio file. Skipping...");
    setTimeout(() => {
        if(isPlaying) nextMusic();
    }, 2000);
});

// Allow users to drag/seek on progress bar
let isDragging = false;

progressArea.addEventListener("mousedown", (e) => {
    isDragging = true;
    updateProgressOnDrag(e);
});

document.addEventListener("mousemove", (e) => {
    if (isDragging) {
        updateProgressOnDrag(e);
    }
});

document.addEventListener("mouseup", () => {
    if (isDragging) {
        isDragging = false;
    }
});

function updateProgressOnDrag(e) {
    const progressAreaRect = progressArea.getBoundingClientRect();
    let offsetX = e.clientX - progressAreaRect.left;
    
    // Clamp values
    if (offsetX < 0) offsetX = 0;
    if (offsetX > progressAreaRect.width) offsetX = progressAreaRect.width;
    
    const progressWidth = progressAreaRect.width;
    const duration = mainAudio.duration;
    
    if (duration) {
        let percentage = (offsetX / progressWidth) * 100;
        progressBar.style.width = `${percentage}%`;
        mainAudio.currentTime = (offsetX / progressWidth) * duration;
    }
}

// Click on progress area (handled by mousedown/drag now, but keeping for touch)
progressArea.addEventListener("touchstart", (e) => {
    const touch = e.touches[0];
    const progressAreaRect = progressArea.getBoundingClientRect();
    const offsetX = touch.clientX - progressAreaRect.left;
    const duration = mainAudio.duration;
    
    if (duration) {
        mainAudio.currentTime = (offsetX / progressAreaRect.width) * duration;
    }
});

// Format time
function formatTime(time) {
    if(isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    let seconds = Math.floor(time % 60);
    if (seconds < 10) seconds = `0${seconds}`;
    return `${minutes}:${seconds}`;
}

// Repeat Button
repeatBtn.addEventListener("click", () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle("active", isRepeat);
    showNotification(isRepeat ? "Repeat On" : "Repeat Off");
});

// Shuffle Button
shuffleBtn.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("active", isShuffle);
    showNotification(isShuffle ? "Shuffle On" : "Shuffle Off");
});

// Ended Event
mainAudio.addEventListener("ended", () => {
    if (isRepeat) {
        mainAudio.currentTime = 0;
        playMusic();
    } else {
        nextMusic();
    }
});

// Volume Control
function updateVolumeUI() {
    mainAudio.volume = isMuted ? 0 : volumeLevel;
    volumeSlider.value = isMuted ? 0 : volumeLevel * 100;
    
    if (isMuted || volumeLevel === 0) {
        volumeIcon.className = "fa-solid fa-volume-xmark";
    } else if (volumeLevel < 0.5) {
        volumeIcon.className = "fa-solid fa-volume-low";
    } else {
        volumeIcon.className = "fa-solid fa-volume-high";
    }
}

volumeSlider.addEventListener("input", (e) => {
    volumeLevel = e.target.value / 100;
    isMuted = volumeLevel === 0;
    updateVolumeUI();
    localStorage.setItem("volumeLevel", volumeLevel);
    localStorage.setItem("isMuted", isMuted);
});

muteBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    updateVolumeUI();
    localStorage.setItem("isMuted", isMuted);
});

// Playlist Rendering
function renderPlaylist() {
    playlistElem.innerHTML = "";
    musicList.forEach((song, index) => {
        const li = document.createElement("li");
        li.classList.add("playlist-item");
        li.setAttribute("data-index", index);
        
        li.innerHTML = `
            <span class="item-index">${index + 1}</span>
            <span class="playing-icon"><i class="fa-solid fa-chart-simple fa-fade"></i></span>
            <div class="item-info">
                <div class="item-title">${song.title}</div>
                <div class="item-artist">${song.artist}</div>
            </div>
        `;
        
        li.addEventListener("click", () => {
            musicIndex = index;
            loadMusic(musicIndex);
            playMusic();
        });
        
        playlistElem.appendChild(li);
    });
    updatePlaylistActiveItem();
}

function updatePlaylistActiveItem() {
    const items = playlistElem.querySelectorAll(".playlist-item");
    items.forEach((item, index) => {
        if (index === musicIndex) {
            item.classList.add("playing");
            // Scroll to view if needed
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            item.classList.remove("playing");
        }
    });
}

// Notification System
let notificationTimeout;
function showNotification(message) {
    notification.textContent = message;
    notification.classList.add("show");
    
    clearTimeout(notificationTimeout);
    notificationTimeout = setTimeout(() => {
        notification.classList.remove("show");
    }, 3000);
}

// Keyboard Shortcuts
document.addEventListener("keydown", (e) => {
    // Ignore if typing in input
    if (e.target.tagName === 'INPUT') return;
    
    switch(e.code) {
        case "Space":
            e.preventDefault(); // Prevent scrolling
            isPlaying ? pauseMusic() : playMusic();
            break;
        case "ArrowRight":
            nextMusic();
            break;
        case "ArrowLeft":
            prevMusic();
            break;
        case "ArrowUp":
            e.preventDefault();
            volumeLevel = Math.min(1, volumeLevel + 0.1);
            isMuted = false;
            updateVolumeUI();
            localStorage.setItem("volumeLevel", volumeLevel);
            localStorage.setItem("isMuted", false);
            break;
        case "ArrowDown":
            e.preventDefault();
            volumeLevel = Math.max(0, volumeLevel - 0.1);
            if(volumeLevel === 0) isMuted = true;
            updateVolumeUI();
            localStorage.setItem("volumeLevel", volumeLevel);
            localStorage.setItem("isMuted", isMuted);
            break;
    }
});

// Playlist Toggle for mobile layout
playlistToggleBtn.addEventListener("click", () => {
    if (window.innerWidth <= 800) {
        playlistPanel.scrollIntoView({ behavior: 'smooth' });
    } else {
        showNotification("Playlist visible");
    }
});
