class MemeCustomizer {
    constructor() {
        this.image = null;
        this.canvas = null;
        this.ctx = null;
        this.init();
        this.loadDefaultImage();
    }

    init() {
        this.setupEventListeners();
        this.updateSizeDisplay();
    }

    loadDefaultImage() {
        // Load the default GIF image
        this.image = new Image();
        this.image.onload = () => {
            this.setupCanvas();
            this.updateMeme();
            document.getElementById('downloadBtn').disabled = false;
        };
        this.image.onerror = () => {
            console.log('Default image not found, starting with placeholder');
        };
        this.image.src = 'bunchie.gif';
    }

    setupEventListeners() {
        // File upload
        document.getElementById('imageInput').addEventListener('change', (e) => {
            this.handleImageUpload(e);
        });

        // Text inputs
        document.getElementById('topText').addEventListener('input', () => this.updateMeme());
        document.getElementById('bottomText').addEventListener('input', () => this.updateMeme());

        // Font controls
        document.getElementById('topFont').addEventListener('change', () => this.updateMeme());
        document.getElementById('bottomFont').addEventListener('change', () => this.updateMeme());

        // Color controls
        document.getElementById('topColor').addEventListener('change', () => this.updateMeme());
        document.getElementById('bottomColor').addEventListener('change', () => this.updateMeme());

        // Size controls
        document.getElementById('topSize').addEventListener('input', (e) => {
            document.getElementById('topSizeValue').textContent = e.target.value + 'px';
            this.updateMeme();
        });
        document.getElementById('bottomSize').addEventListener('input', (e) => {
            document.getElementById('bottomSizeValue').textContent = e.target.value + 'px';
            this.updateMeme();
        });

        // Outline controls
        document.getElementById('topOutline').addEventListener('change', () => this.updateMeme());
        document.getElementById('bottomOutline').addEventListener('change', () => this.updateMeme());

        // Action buttons
        document.getElementById('downloadBtn').addEventListener('click', () => this.downloadMeme());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetMeme());
    }

    handleImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            this.image = new Image();
            this.image.onload = () => {
                this.setupCanvas();
                this.updateMeme();
                document.getElementById('downloadBtn').disabled = false;
            };
            this.image.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    setupCanvas() {
        const memeCanvas = document.getElementById('memeCanvas');
        memeCanvas.innerHTML = '';

        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');

        // Set canvas size to match image
        this.canvas.width = this.image.width;
        this.canvas.height = this.image.height;

        // Add canvas to DOM
        memeCanvas.appendChild(this.canvas);

        // Create a wrapper for responsive scaling
        const wrapper = document.createElement('div');
        wrapper.style.cssText = `
            position: relative;
            max-width: 100%;
            max-height: 600px;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        `;
        
        // Move canvas to wrapper
        wrapper.appendChild(this.canvas);
        memeCanvas.appendChild(wrapper);
    }

    updateMeme() {
        if (!this.image || !this.canvas) return;

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw image
        this.ctx.drawImage(this.image, 0, 0, this.canvas.width, this.canvas.height);

        // Get text values
        const topText = document.getElementById('topText').value;
        const bottomText = document.getElementById('bottomText').value;

        // Draw top text
        if (topText) {
            this.drawText(topText, 'top');
        }

        // Draw bottom text
        if (bottomText) {
            this.drawText(bottomText, 'bottom');
        }
    }

    drawText(text, position) {
        const isTop = position === 'top';
        const fontSelect = document.getElementById(isTop ? 'topFont' : 'bottomFont');
        const colorPicker = document.getElementById(isTop ? 'topColor' : 'bottomColor');
        const sizeSlider = document.getElementById(isTop ? 'topSize' : 'bottomSize');
        const outlineCheckbox = document.getElementById(isTop ? 'topOutline' : 'bottomOutline');

        const font = fontSelect.value;
        const color = colorPicker.value;
        const size = parseInt(sizeSlider.value);
        const hasOutline = outlineCheckbox.checked;

        // Set font
        this.ctx.font = `bold ${size}px ${font}`;
        this.ctx.textAlign = 'center';

        // Calculate position
        const x = this.canvas.width / 2;
        const y = isTop ? size + 20 : this.canvas.height - 20;

        // Draw outline if enabled
        if (hasOutline) {
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = size / 15;
            this.ctx.strokeText(text, x, y);
        }

        // Draw text
        this.ctx.fillStyle = color;
        this.ctx.fillText(text, x, y);
    }

    downloadMeme() {
        if (!this.canvas) return;

        // Create a temporary link
        const link = document.createElement('a');
        link.download = 'meme.png';
        link.href = this.canvas.toDataURL();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    resetMeme() {
        // Reset all inputs
        document.getElementById('imageInput').value = '';
        document.getElementById('topText').value = '';
        document.getElementById('bottomText').value = '';
        document.getElementById('topColor').value = '#ffffff';
        document.getElementById('bottomColor').value = '#ffffff';
        document.getElementById('topSize').value = '40';
        document.getElementById('bottomSize').value = '40';
        document.getElementById('topFont').value = 'Impact';
        document.getElementById('bottomFont').value = 'Impact';
        document.getElementById('topOutline').checked = true;
        document.getElementById('bottomOutline').checked = true;

        // Reload the default image
        this.loadDefaultImage();

        // Update size display
        this.updateSizeDisplay();
    }

    updateSizeDisplay() {
        document.getElementById('topSizeValue').textContent = document.getElementById('topSize').value + 'px';
        document.getElementById('bottomSizeValue').textContent = document.getElementById('bottomSize').value + 'px';
    }
}

// Initialize the meme customizer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MemeCustomizer();
});

// Add some fun features
document.addEventListener('DOMContentLoaded', () => {
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + S to download
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            const downloadBtn = document.getElementById('downloadBtn');
            if (!downloadBtn.disabled) {
                downloadBtn.click();
            }
        }
        
        // Ctrl/Cmd + R to reset
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            document.getElementById('resetBtn').click();
        }
    });

    // Add drag and drop support
    const memeCanvas = document.getElementById('memeCanvas');
    
    memeCanvas.addEventListener('dragover', (e) => {
        e.preventDefault();
        memeCanvas.style.border = '2px dashed #667eea';
    });

    memeCanvas.addEventListener('dragleave', (e) => {
        e.preventDefault();
        memeCanvas.style.border = '';
    });

    memeCanvas.addEventListener('drop', (e) => {
        e.preventDefault();
        memeCanvas.style.border = '';
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            const fileInput = document.getElementById('imageInput');
            fileInput.files = files;
            fileInput.dispatchEvent(new Event('change'));
        }
    });
}); 