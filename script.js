// Get DOM elements
const imageInput = document.getElementById('imageInput');
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const textSizeSlider = document.getElementById('textSize');
const sizeValue = document.getElementById('sizeValue');
const textColorInput = document.getElementById('textColor');
const colorPreview = document.getElementById('colorPreview');
const downloadBtn = document.getElementById('downloadBtn');
const canvasPlaceholder = document.getElementById('canvasPlaceholder');

// State variables
let currentImage = null;
let fontSize = 50;
const maxCanvasWidth = 800;
const maxCanvasHeight = 600;

// Initialize canvas
function initCanvas() {
    canvas.width = maxCanvasWidth;
    canvas.height = maxCanvasHeight;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Load image from file input
imageInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                currentImage = img;
                canvasPlaceholder.classList.add('hidden');
                canvas.classList.add('loaded');
                drawMeme();
                downloadBtn.disabled = false;
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// Draw the meme on canvas
function drawMeme() {
    if (!currentImage) {
        return;
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate image dimensions to fit canvas while maintaining aspect ratio
    const imgAspect = currentImage.width / currentImage.height;
    const canvasAspect = canvas.width / canvas.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;
    
    if (imgAspect > canvasAspect) {
        // Image is wider than canvas
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgAspect;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        // Image is taller than canvas
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgAspect;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    }

    // Draw image
    ctx.drawImage(currentImage, offsetX, offsetY, drawWidth, drawHeight);

    // Get text color
    const textColor = textColorInput.value;

    // Draw top text
    if (topTextInput.value.trim()) {
        drawText(topTextInput.value, canvas.width / 2, fontSize / 2 + 20, fontSize, textColor);
    }

    // Draw bottom text
    if (bottomTextInput.value.trim()) {
        drawText(bottomTextInput.value, canvas.width / 2, canvas.height - fontSize / 2 - 20, fontSize, textColor);
    }
}

// Draw text with customizable fill color and black stroke
function drawText(text, x, y, size, textColor = '#ffffff') {
    ctx.save();
    
    // Set font
    ctx.font = `bold ${size}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw black stroke (border) - made thicker
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(3, size / 8);
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeText(text, x, y);
    
    // Draw text fill with selected color
    ctx.fillStyle = textColor;
    ctx.fillText(text, x, y);
    
    ctx.restore();
}

// Update text size display
textSizeSlider.addEventListener('input', function(e) {
    fontSize = parseInt(e.target.value);
    sizeValue.textContent = fontSize;
    drawMeme();
});

// Update meme when text changes
topTextInput.addEventListener('input', drawMeme);
bottomTextInput.addEventListener('input', drawMeme);

// Update meme when color changes
textColorInput.addEventListener('input', function(e) {
    colorPreview.textContent = e.target.value.toUpperCase();
    drawMeme();
});

// Download meme
downloadBtn.addEventListener('click', function() {
    if (!currentImage) {
        return;
    }

    // Create a temporary canvas with the original image dimensions for better quality
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    
    // Use original image dimensions or scale up for better quality
    const scale = 2; // 2x for better quality
    tempCanvas.width = currentImage.width * scale;
    tempCanvas.height = currentImage.height * scale;
    
    // Draw image at full size
    tempCtx.drawImage(currentImage, 0, 0, tempCanvas.width, tempCanvas.height);
    
    // Calculate text size for temp canvas
    const tempFontSize = fontSize * scale;
    const textColor = textColorInput.value;
    
    // Draw top text
    if (topTextInput.value.trim()) {
        tempCtx.save();
        tempCtx.font = `bold ${tempFontSize}px Impact, Arial Black, sans-serif`;
        tempCtx.textAlign = 'center';
        tempCtx.textBaseline = 'middle';
        tempCtx.strokeStyle = '#000000';
        tempCtx.lineWidth = Math.max(3, tempFontSize / 8);
        tempCtx.lineJoin = 'round';
        tempCtx.miterLimit = 2;
        tempCtx.strokeText(topTextInput.value, tempCanvas.width / 2, tempFontSize / 2 + 20 * scale);
        tempCtx.fillStyle = textColor;
        tempCtx.fillText(topTextInput.value, tempCanvas.width / 2, tempFontSize / 2 + 20 * scale);
        tempCtx.restore();
    }
    
    // Draw bottom text
    if (bottomTextInput.value.trim()) {
        tempCtx.save();
        tempCtx.font = `bold ${tempFontSize}px Impact, Arial Black, sans-serif`;
        tempCtx.textAlign = 'center';
        tempCtx.textBaseline = 'middle';
        tempCtx.strokeStyle = '#000000';
        tempCtx.lineWidth = Math.max(3, tempFontSize / 8);
        tempCtx.lineJoin = 'round';
        tempCtx.miterLimit = 2;
        tempCtx.strokeText(bottomTextInput.value, tempCanvas.width / 2, tempCanvas.height - tempFontSize / 2 - 20 * scale);
        tempCtx.fillStyle = textColor;
        tempCtx.fillText(bottomTextInput.value, tempCanvas.width / 2, tempCanvas.height - tempFontSize / 2 - 20 * scale);
        tempCtx.restore();
    }
    
    // Convert to image and download
    tempCanvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meme.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 'image/png');
});

// Initialize canvas on load
initCanvas();

// Initialize color preview
colorPreview.textContent = textColorInput.value.toUpperCase();
