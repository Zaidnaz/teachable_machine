document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const questionInput = document.getElementById('question-input');
    const chatWindow = document.getElementById('chat-window');
    const pdfUploadInput = document.getElementById('pdf-upload');
    const uploadArea = document.getElementById('upload-area');
    const uploadStatus = document.getElementById('upload-status');
    const chatButton = chatForm.querySelector('button');

    let selectedFile = null;

    // --- Event Listeners for Upload Area ---
    uploadArea.addEventListener('click', () => pdfUploadInput.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('hover');
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('hover');
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('hover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelection(files[0]);
        }
    });
    pdfUploadInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelection(e.target.files[0]);
        }
    });

    function handleFileSelection(file) {
        if (file && file.type === 'application/pdf') {
            selectedFile = file;
            showStatus(`Selected: '${file.name}'`, 'success');
            questionInput.disabled = false;
            chatButton.disabled = false;
        } else {
            selectedFile = null;
            showStatus('Please upload a valid PDF file.', 'error');
            questionInput.disabled = true;
            chatButton.disabled = true;
        }
    }

    let statusTimeout;
    function showStatus(message, type) {
        clearTimeout(statusTimeout);
        uploadStatus.textContent = message;
        uploadStatus.className = `status-message visible ${type}`;
        statusTimeout = setTimeout(() => {
            uploadStatus.classList.remove('visible');
        }, 5000);
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const question = questionInput.value.trim();
        if (!question || !selectedFile) return;

        addMessage(question, 'user');
        questionInput.value = '';
        chatButton.disabled = true;

        const thinkingMessage = addMessage('AI is thinking...', 'ai thinking');

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('question', question);

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Something went wrong');
            }

            const data = await response.json();
            thinkingMessage.innerHTML = marked.parse(data.answer);
            thinkingMessage.classList.remove('thinking');
        } catch (error) {
            thinkingMessage.innerHTML = `Error: ${error.message}`;
            thinkingMessage.classList.remove('thinking');
            thinkingMessage.classList.add('error');
        } finally {
            chatButton.disabled = false;
            chatWindow.scrollTop = chatWindow.scrollHeight;
        }
    });

    function addMessage(text, sender) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${sender}`;
        if (sender === 'user') {
            messageElement.textContent = text;
        } else {
            messageElement.innerHTML = text;
        }
        chatWindow.appendChild(messageElement);
        chatWindow.scrollTop = chatWindow.scrollHeight;
        return messageElement;
    }
});