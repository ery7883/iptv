class Teleprompter {
    constructor() {
        this.isPlaying = false;
        this.currentPosition = 0;
        this.speed = 1;
        this.fontSize = 24;
        this.animationFrame = null;
        this.isFullscreen = false;
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initializeElements() {
        // Control elements
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.speedSlider = document.getElementById('speedSlider');
        this.speedValue = document.getElementById('speedValue');
        this.fontSlider = document.getElementById('fontSlider');
        this.fontValue = document.getElementById('fontValue');
        
        // Content elements
        this.teleprompter = document.getElementById('teleprompter');
        this.content = document.getElementById('content');
        this.controlPanel = document.getElementById('controlPanel');
        
        // Set initial position
        this.resetPosition();
    }
    
    bindEvents() {
        // Control buttons
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        // Sliders
        this.speedSlider.addEventListener('input', (e) => this.setSpeed(e.target.value));
        this.fontSlider.addEventListener('input', (e) => this.setFontSize(e.target.value));
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Mouse movement in fullscreen
        document.addEventListener('mousemove', () => this.handleMouseMove());
        
        // Click to play/pause
        this.teleprompter.addEventListener('click', () => this.togglePlayPause());
        
        // Fullscreen change event
        document.addEventListener('fullscreenchange', () => this.handleFullscreenChange());
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    play() {
        this.isPlaying = true;
        this.playPauseBtn.textContent = '⏸ Pause';
        this.playPauseBtn.classList.add('playing');
        this.animate();
    }
    
    pause() {
        this.isPlaying = false;
        this.playPauseBtn.textContent = '▶ Play';
        this.playPauseBtn.classList.remove('playing');
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }
    
    reset() {
        this.pause();
        this.currentPosition = 0;
        this.resetPosition();
    }
    
    resetPosition() {
        const teleprompterHeight = this.teleprompter.clientHeight;
        this.content.style.transform = `translateY(${teleprompterHeight}px)`;
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        this.currentPosition += this.speed * 0.5; // Adjust scroll speed
        
        const teleprompterHeight = this.teleprompter.clientHeight;
        const contentHeight = this.content.clientHeight;
        const maxPosition = teleprompterHeight + contentHeight;
        
        if (this.currentPosition >= maxPosition) {
            this.pause();
            return;
        }
        
        const translateY = teleprompterHeight - this.currentPosition;
        this.content.style.transform = `translateY(${translateY}px)`;
        
        this.animationFrame = requestAnimationFrame(() => this.animate());
    }
    
    setSpeed(value) {
        this.speed = parseFloat(value);
        this.speedValue.textContent = `${this.speed}x`;
    }
    
    setFontSize(value) {
        this.fontSize = parseInt(value);
        this.fontValue.textContent = `${this.fontSize}px`;
        this.content.style.fontSize = `${this.fontSize}px`;
    }
    
    toggleFullscreen() {
        if (!this.isFullscreen) {
            this.enterFullscreen();
        } else {
            this.exitFullscreen();
        }
    }
    
    enterFullscreen() {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
        }
        document.body.classList.add('fullscreen');
        this.fullscreenBtn.textContent = '⛶ Exit Fullscreen';
        this.isFullscreen = true;
        this.hideControlsTimeout();
    }
    
    exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
        document.body.classList.remove('fullscreen');
        this.fullscreenBtn.textContent = '⛶ Fullscreen';
        this.isFullscreen = false;
        this.controlPanel.classList.remove('show');
        if (this.hideControlsTimer) {
            clearTimeout(this.hideControlsTimer);
        }
    }
    
    handleFullscreenChange() {
        if (!document.fullscreenElement && this.isFullscreen) {
            this.exitFullscreen();
        }
    }
    
    hideControlsTimeout() {
        if (this.hideControlsTimer) {
            clearTimeout(this.hideControlsTimer);
        }
        this.controlPanel.classList.add('show');
        this.hideControlsTimer = setTimeout(() => {
            if (this.isFullscreen) {
                this.controlPanel.classList.remove('show');
            }
        }, 3000);
    }
    
    handleMouseMove() {
        if (this.isFullscreen) {
            this.hideControlsTimeout();
        }
    }
    
    handleKeyboard(e) {
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                this.togglePlayPause();
                break;
            case 'KeyR':
                e.preventDefault();
                this.reset();
                break;
            case 'KeyF':
                e.preventDefault();
                this.toggleFullscreen();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.adjustSpeed(0.1);
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.adjustSpeed(-0.1);
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.adjustFontSize(2);
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.adjustFontSize(-2);
                break;
            case 'Escape':
                if (this.isFullscreen) {
                    this.exitFullscreen();
                }
                break;
        }
    }
    
    adjustSpeed(delta) {
        const newSpeed = Math.max(0.5, Math.min(3, this.speed + delta));
        this.speedSlider.value = newSpeed;
        this.setSpeed(newSpeed);
    }
    
    adjustFontSize(delta) {
        const newSize = Math.max(16, Math.min(48, this.fontSize + delta));
        this.fontSlider.value = newSize;
        this.setFontSize(newSize);
    }
    
    updateDisplay() {
        this.speedValue.textContent = `${this.speed}x`;
        this.fontValue.textContent = `${this.fontSize}px`;
        this.content.style.fontSize = `${this.fontSize}px`;
    }
}

// Initialize teleprompter when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const teleprompter = new Teleprompter();
    
    // Add instructions overlay on first load
    setTimeout(() => {
        if (!localStorage.getItem('teleprompter-instructions-shown')) {
            showInstructions();
            localStorage.setItem('teleprompter-instructions-shown', 'true');
        }
    }, 1000);
});

function showInstructions() {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        color: white;
        font-family: Arial, sans-serif;
    `;
    
    modal.innerHTML = `
        <div style="background: #333; padding: 30px; border-radius: 10px; max-width: 500px; text-align: center;">
            <h2 style="color: #4CAF50; margin-bottom: 20px;">Kontrol Teleprompter</h2>
            <div style="text-align: left; margin-bottom: 20px;">
                <p><strong>Keyboard Shortcuts:</strong></p>
                <ul style="list-style-position: inside;">
                    <li><strong>Space</strong> - Play/Pause</li>
                    <li><strong>R</strong> - Reset</li>
                    <li><strong>F</strong> - Fullscreen</li>
                    <li><strong>↑↓</strong> - Kecepatan</li>
                    <li><strong>←→</strong> - Font Size</li>
                    <li><strong>Esc</strong> - Exit Fullscreen</li>
                </ul>
                <p style="margin-top: 15px;"><strong>Mouse:</strong></p>
                <ul style="list-style-position: inside;">
                    <li>Klik layar - Play/Pause</li>
                    <li>Gerakkan mouse di fullscreen - Tampilkan kontrol</li>
                </ul>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="background: #4CAF50; color: white; border: none; padding: 10px 20px; 
                           border-radius: 5px; cursor: pointer; font-size: 16px;">
                Mengerti
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
}
