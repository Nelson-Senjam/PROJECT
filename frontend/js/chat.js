
const input = document.getElementById('message');
const counter = document.getElementById('counter');
const messages = document.getElementById('messages');
const sendBtn = document.getElementById('sendBtn');
let isSending = false;

input.addEventListener('input', () => counter.textContent = `${input.value.length}/500`);
sendBtn.addEventListener('click', sendMessage);
input.addEventListener('keypress', e => { if (e.key === 'Enter') sendMessage(); });

function escapeHtml(text) {
  const el = document.createElement('div');
  el.innerText = text;
  return el.innerHTML;
}

function apiUrl() {
  const backendOrigin = 'http://127.0.0.1:3000';
  return `${backendOrigin}/api/chat`;
}

function appendMessage(role, content) {
  const wrapper = document.createElement('div');
  wrapper.className = `msg ${role}`;
  wrapper.innerHTML = `<span class="tag">${role === 'user' ? 'You' : 'TourGuide AI'}</span><p>${escapeHtml(content)}</p>`;
  messages.appendChild(wrapper);
  messages.scrollTop = messages.scrollHeight;
}

async function sendMessage() {
  if (isSending) return;
  const message = input.value.trim();
  if (!message) return;

  appendMessage('user', message);
  input.value = '';
  counter.textContent = '0/500';
  sendBtn.disabled = true;
  sendBtn.textContent = 'Sending...';
  isSending = true;

  try {
    const res = await fetch(apiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    if (!res.ok) {
      const errorText = await res.text();
      const instructions = res.status === 404 ? '\nHint: Open the app at http://localhost:3000/ when the backend is running.' : '';
      appendMessage('bot', `Unable to reach backend: ${res.status} ${res.statusText}\n${errorText}${instructions}`);
      return;
    }

    const data = await res.json();
    appendMessage('bot', data.reply || data.error || 'No response received.');
  } catch (error) {
    appendMessage('bot', `Network error: ${error.message}`);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'Send';
    isSending = false;
  }
}
