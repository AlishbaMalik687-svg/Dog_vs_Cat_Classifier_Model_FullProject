const API_URL = 'http://localhost:5000';
let selectedFile = null;

// File input change
document.getElementById('fileInput').addEventListener('change', (e) => {
    handleFile(e.target.files[0]);
});

// Drag & Drop
const uploadBox = document.getElementById('uploadBox');
uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('dragover');
});
uploadBox.addEventListener('dragleave', () => uploadBox.classList.remove('dragover'));
uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    handleFile(e.dataTransfer.files[0]);
});
uploadBox.addEventListener('click', () => {
    if (!selectedFile) document.getElementById('fileInput').click();
});

function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    selectedFile = file;

    const reader = new FileReader();
    reader.onload = (e) => {
        const preview = document.getElementById('previewImg');
        preview.src = e.target.result;
        preview.classList.remove('hidden');
        document.getElementById('uploadContent').classList.add('hidden');
    };
    reader.readAsDataURL(file);
    document.getElementById('predictBtn').disabled = false;
}

async function predict() {
    if (!selectedFile) return;

    // Show loading
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('resultSection').classList.add('hidden');
    document.getElementById('predictBtn').disabled = true;

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
        const response = await fetch(`${API_URL}/predict`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        // Hide loading
        document.getElementById('loading').classList.add('hidden');

        // Show result
        document.getElementById('resultEmoji').textContent = data.label === 'Dog' ? '🐶' : '🐱';
        document.getElementById('resultLabel').textContent = `It's a ${data.label}!`;
        document.getElementById('confidenceText').textContent = `${data.confidence}% confidence`;

        // Confidence bar
        const fillWidth = data.label === 'Dog' ? data.confidence : (100 - data.confidence);
        document.getElementById('confidenceFill').style.width = fillWidth + '%';

        document.getElementById('resultSection').classList.remove('hidden');
        document.getElementById('predictBtn').disabled = false;

    } catch (error) {
        document.getElementById('loading').classList.add('hidden');
        alert('❌ Server se connect nahi ho saka. Flask server run kar rahe ho?');
        document.getElementById('predictBtn').disabled = false;
    }
}

function reset() {
    selectedFile = null;
    document.getElementById('previewImg').classList.add('hidden');
    document.getElementById('uploadContent').classList.remove('hidden');
    document.getElementById('resultSection').classList.add('hidden');
    document.getElementById('fileInput').value = '';
    document.getElementById('predictBtn').disabled = true;
}