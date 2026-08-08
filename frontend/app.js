const apiBase = '';
const uploadForm = document.getElementById('uploadForm');
const pdfFileInput = document.getElementById('pdfFile');
const uploadStatus = document.getElementById('uploadStatus');
const documentsList = document.getElementById('documentsList');
const refreshDocsButton = document.getElementById('refreshDocs');
const connectionStatus = document.getElementById('connectionStatus');
const chatWindow = document.getElementById('chatWindow');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');

let socket;
let buffer = '';

function createMessage(text, sender='bot', source=false) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${sender}`;

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  wrapper.appendChild(bubble);

  if (source) {
    const sourceLabel = document.createElement('div');
    sourceLabel.className = 'message source';
    sourceLabel.textContent = text;
    wrapper.appendChild(sourceLabel);
  }

  return wrapper;
}

function addChatMessage(text, sender='bot', source=false) {
  const message = createMessage(text, sender, source);
  chatWindow.appendChild(message);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function fetchDocuments() {
  try {
    const response = await fetch(`${apiBase}/get_documents/`);
    const data = await response.json();

    documentsList.innerHTML = '';
    if (Array.isArray(data.data) && data.data.length) {
      data.data.forEach((name) => {
        const item = document.createElement('li');
        item.textContent = name;
        documentsList.appendChild(item);
      });
    } else {
      documentsList.innerHTML = '<li>No documents available.</li>';
    }
  } catch (error) {
    documentsList.innerHTML = '<li>Failed to load documents.</li>';
  }
}

async function uploadPdf(file) {
  const payload = new FormData();
  payload.append('file', file);

  uploadStatus.textContent = 'Uploading...';

  try {
    const response = await fetch(`${apiBase}/upload_pdf/`, {
      method: 'POST',
      body: payload,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Upload failed (${response.status}): ${text}`);
    }

    uploadStatus.textContent = 'Upload successful!';
    fetchDocuments();
  } catch (error) {
    uploadStatus.textContent = `Upload failed. ${error.message}`;
    console.error(error);
  }
}

function connectWebSocket() {
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${wsProtocol}//${window.location.host}/ws/chat`;
  socket = new WebSocket(wsUrl);

  socket.addEventListener('open', () => {
    connectionStatus.textContent = 'Connected';
    connectionStatus.style.color = '#16a34a';
  });

  socket.addEventListener('message', (event) => {
    const payload = JSON.parse(event.data);

    if (payload.event_type === 'answer') {
      // Previous streaming implementation (commented out):
      // if (payload.event_type === 'answer') {
      //   buffer += payload.data;
      //   if (buffer.endsWith('\n') || payload.data.endsWith(' ')) {
      //     if (buffer.trim()) {
      //       addChatMessage(buffer.trim(), 'bot');
      //     }
      //     buffer = '';
      //   }
      // }

      addChatMessage(payload.data, 'bot');
      if (payload.source) {
        addChatMessage(payload.source, 'bot');
      }
    }
  });

  socket.addEventListener('close', () => {
    connectionStatus.textContent = 'Disconnected';
    connectionStatus.style.color = '#dc2626';
    setTimeout(connectWebSocket, 2000);
  });

  socket.addEventListener('error', () => {
    connectionStatus.textContent = 'Error';
    connectionStatus.style.color = '#dc2626';
  });
}

uploadForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const file = pdfFileInput.files[0];
  if (!file) {
    uploadStatus.textContent = 'Please select a PDF file.';
    return;
  }
  uploadPdf(file);
});

refreshDocsButton.addEventListener('click', () => {
  fetchDocuments();
});

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const message = chatInput.value.trim();
  if (!message || !socket || socket.readyState !== WebSocket.OPEN) {
    return;
  }

  addChatMessage(message, 'user');
  socket.send(message);
  chatInput.value = '';
});

window.addEventListener('load', () => {
  fetchDocuments();
  connectWebSocket();
});
