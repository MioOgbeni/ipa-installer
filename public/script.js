const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const selectFileBtn = document.getElementById('selectFileBtn');
const progressContainer = document.getElementById('progressContainer');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultSection = document.getElementById('resultSection');

// Drag and drop handlers
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].name.endsWith('.ipa')) {
        handleFileUpload(files[0]);
    } else {
        alert('Please upload a valid IPA file');
    }
});

// File select button
selectFileBtn.addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileUpload(e.target.files[0]);
    }
});

// Handle file upload
async function handleFileUpload(file) {
    // Validate file
    if (!file.name.endsWith('.ipa')) {
        alert('Please select a valid IPA file');
        return;
    }

    // Show progress
    uploadArea.style.display = 'none';
    progressContainer.style.display = 'block';
    progressText.textContent = 'Uploading and processing...';
    
    // Create form data
    const formData = new FormData();
    formData.append('ipa', file);

    try {
        // Upload file
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || 'Upload failed');
        }

        // Show success
        progressFill.style.width = '100%';
        progressText.textContent = 'Upload complete!';
        
        setTimeout(() => {
            displayResult(result.data);
        }, 500);

    } catch (error) {
        console.error('Upload error:', error);
        alert(`Upload failed: ${error.message}`);
        resetUpload();
    }
}

// Display upload result
function displayResult(data) {
    // Hide upload section
    document.querySelector('.upload-section').style.display = 'none';
    
    // Populate app info
    const appInfo = document.getElementById('appInfo');
    appInfo.innerHTML = `
        <div class="info-item">
            <span class="info-label">App Name:</span>
            <span class="info-value">${data.metadata.bundleDisplayName || data.metadata.bundleName}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Bundle ID:</span>
            <span class="info-value">${data.metadata.bundleIdentifier}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Version:</span>
            <span class="info-value">${data.metadata.bundleShortVersion || data.metadata.bundleVersion}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Upload ID:</span>
            <span class="info-value">${data.uploadId}</span>
        </div>
    `;

    // Populate URLs
    document.getElementById('installPageUrl').value = data.installPageUrl;
    document.getElementById('installUrl').value = data.installUrl;
    document.getElementById('openInstallPage').href = data.installPageUrl;

    // Show result section
    resultSection.style.display = 'block';
    resultSection.scrollIntoView({ behavior: 'smooth' });
}

// Copy to clipboard
function copyToClipboard(elementId) {
    const input = document.getElementById(elementId);
    input.select();
    input.setSelectionRange(0, 99999); // For mobile devices

    try {
        document.execCommand('copy');
        
        // Visual feedback
        const button = input.nextElementSibling;
        const originalText = button.textContent;
        button.textContent = '✓ Copied!';
        button.classList.add('copied');
        
        setTimeout(() => {
            button.textContent = originalText;
            button.classList.remove('copied');
        }, 2000);
    } catch (err) {
        alert('Failed to copy to clipboard');
    }
}

// Reset upload form
function resetUpload() {
    document.querySelector('.upload-section').style.display = 'block';
    uploadArea.style.display = 'block';
    progressContainer.style.display = 'none';
    resultSection.style.display = 'none';
    progressFill.style.width = '0%';
    fileInput.value = '';
}
