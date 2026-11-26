// Secret Santa Application Logic (Streamlined Private Links Version)

// State
let participants = [];
let secretSantaPairs = []; // Array of { giver, receiver }
let portalData = null; // Used when viewing individual personal link
let currentPortalToken = null;

// Load initial data from localStorage if exists
function loadSavedData() {
  try {
    const saved = localStorage.getItem('secret_santa_participants');
    if (saved) {
      participants = JSON.parse(saved);
      renderParticipantsList();
    }

    const savedPairs = localStorage.getItem('secret_santa_pairs');
    if (savedPairs) {
      secretSantaPairs = JSON.parse(savedPairs);
      if (secretSantaPairs.length > 0) {
        displayResults();
      }
    }
  } catch (e) {
    console.warn('Could not read from localStorage', e);
  }
}

function saveData() {
  try {
    localStorage.setItem('secret_santa_participants', JSON.stringify(participants));
    localStorage.setItem('secret_santa_pairs', JSON.stringify(secretSantaPairs));
  } catch (e) {
    console.warn('Could not save to localStorage', e);
  }
}

// Tab Switching
function switchTab(mode) {
  const singleTab = document.getElementById('tabSingleBtn');
  const bulkTab = document.getElementById('tabBulkBtn');
  const singleSection = document.getElementById('singleEntrySection');
  const bulkSection = document.getElementById('bulkEntrySection');

  if (mode === 'single') {
    singleTab.classList.add('active');
    bulkTab.classList.remove('active');
    singleSection.classList.remove('hidden');
    bulkSection.classList.add('hidden');
  } else {
    singleTab.classList.remove('active');
    bulkTab.classList.add('active');
    singleSection.classList.add('hidden');
    bulkSection.classList.remove('hidden');
  }
}

// Add Single Person
function handleAddPerson(e) {
  e.preventDefault();
  const nameInput = document.getElementById('personName');
  const groupInput = document.getElementById('personGroup');

  const name = nameInput.value.trim();
  const group = groupInput.value.trim();

  if (!name) return;

  // Check duplicate
  const exists = participants.some(p => p.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    showToast(`⚠️ "${name}" is already in the list!`);
    return;
  }

  participants.push({
    id: Date.now() + Math.random().toString(36).substr(2, 5),
    name: name,
    group: group || null
  });

  nameInput.value = '';
  groupInput.value = '';
  nameInput.focus();

  // Reset generated pairs when participant list changes
  secretSantaPairs = [];
  document.getElementById('resultsCard').classList.add('hidden');

  saveData();
  renderParticipantsList();
  showToast(`✅ "${name}" added successfully!`);
}

// Add Bulk People
function handleBulkAdd() {
  const bulkInput = document.getElementById('bulkInput');
  const text = bulkInput.value.trim();
  if (!text) {
    showToast('⚠️ Please enter names to add!');
    return;
  }

  const lines = text.split('\n');
  let addedCount = 0;

  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    let name = trimmed;
    let group = null;

    if (trimmed.includes(',')) {
      const parts = trimmed.split(',');
      name = parts[0].trim();
      group = parts.slice(1).join(',').trim() || null;
    }

    if (name && !participants.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      participants.push({
        id: Date.now() + Math.random().toString(36).substr(2, 5),
        name: name,
        group: group
      });
      addedCount++;
    }
  });

  bulkInput.value = '';
  secretSantaPairs = [];
  document.getElementById('resultsCard').classList.add('hidden');

  saveData();
  renderParticipantsList();
  switchTab('single');
  showToast(`🎉 Added ${addedCount} participants!`);
}

// Remove Participant
function removeParticipant(id) {
  participants = participants.filter(p => p.id !== id);
  secretSantaPairs = [];
  document.getElementById('resultsCard').classList.add('hidden');
  saveData();
  renderParticipantsList();
}

// Clear All
function clearAllParticipants() {
  if (!confirm('Are you sure you want to remove all participants?')) return;
  participants = [];
  secretSantaPairs = [];
  saveData();
  renderParticipantsList();
  document.getElementById('resultsCard').classList.add('hidden');
  showToast('🗑️ All participants cleared.');
}

// Render Participants
function renderParticipantsList() {
  const listEl = document.getElementById('participantsList');
  const countEl = document.getElementById('participantCount');
  const emptyState = document.getElementById('emptyState');
  const clearBtn = document.getElementById('clearBtn');
  const generateBtn = document.getElementById('generateBtn');
  const validationMsg = document.getElementById('validationMsg');

  countEl.innerText = participants.length;

  if (participants.length === 0) {
    emptyState.style.display = 'block';
    clearBtn.style.display = 'none';
    generateBtn.disabled = true;
    validationMsg.style.display = 'block';
    listEl.innerHTML = '';
    return;
  }

  emptyState.style.display = 'none';
  clearBtn.style.display = 'inline-block';

  if (participants.length >= 3) {
    generateBtn.disabled = false;
    validationMsg.style.display = 'none';
  } else {
    generateBtn.disabled = true;
    validationMsg.style.display = 'block';
  }

  listEl.innerHTML = participants.map(p => `
    <div class="participant-chip">
      <div class="chip-content">
        <span class="chip-name">${escapeHtml(p.name)}</span>
        ${p.group ? `<span class="chip-group">🏷️ ${escapeHtml(p.group)}</span>` : ''}
      </div>
      <button class="chip-delete" title="Remove" onclick="removeParticipant('${p.id}')">✕</button>
    </div>
  `).join('');
}

// Utility: Escape HTML
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, function(m) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m];
  });
}

// Secret Santa Derangement Algorithm with Backtracking
function generateSecretSanta() {
  if (participants.length < 3) {
    alert('At least 3 participants are required to draw Secret Santa!');
    return;
  }

  const preventSameGroup = document.getElementById('preventSameGroup').checked;

  // Check if same-group exclusion makes it mathematically impossible
  if (preventSameGroup) {
    const groupCounts = {};
    let maxGroupSize = 0;
    let dominantGroup = '';

    participants.forEach(p => {
      if (p.group && p.group.trim()) {
        const grp = p.group.trim().toLowerCase();
        groupCounts[grp] = (groupCounts[grp] || 0) + 1;
        if (groupCounts[grp] > maxGroupSize) {
          maxGroupSize = groupCounts[grp];
          dominantGroup = p.group;
        }
      }
    });

    if (maxGroupSize > Math.floor(participants.length / 2)) {
      alert(`⚠️ Group "${dominantGroup}" has ${maxGroupSize} members, which is more than half of the total ${participants.length} participants.\n\nA valid Secret Santa matching with "Same-Group Exclusion" is mathematically impossible. Please add more participants from other groups or disable "Prevent Same-Group Pairing".`);
      return;
    }
  }

  // Shuffle copy of participants
  const givers = [...participants];
  shuffleArray(givers);

  // Backtracking solver to find valid receiver list
  const receivers = findValidAssignment(givers, preventSameGroup);

  if (!receivers) {
    alert('⚠️ Could not find a valid pairing with the current rules. Please review group rules or add more participants.');
    return;
  }

  // Build pairs
  secretSantaPairs = givers.map((giver, idx) => ({
    giver: giver,
    receiver: receivers[idx]
  }));

  saveData();
  displayResults();
  showToast('🎁 Secret Santa links generated!');
}

// Backtracking solver
function findValidAssignment(givers, preventSameGroup) {
  const n = givers.length;
  const used = new Array(n).fill(false);
  const result = new Array(n);
  const candidateIndices = Array.from({ length: n }, (_, i) => i);

  function isValid(giverIdx, receiverIdx) {
    if (givers[giverIdx].id === givers[receiverIdx].id) {
      return false;
    }

    if (preventSameGroup) {
      const gGroup = givers[giverIdx].group ? givers[giverIdx].group.trim().toLowerCase() : null;
      const rGroup = givers[receiverIdx].group ? givers[receiverIdx].group.trim().toLowerCase() : null;
      if (gGroup && rGroup && gGroup === rGroup) {
        return false;
      }
    }

    return true;
  }

  function backtrack(idx) {
    if (idx === n) {
      return true;
    }

    const shuffledCandidates = [...candidateIndices];
    shuffleArray(shuffledCandidates);

    for (let c of shuffledCandidates) {
      if (!used[c] && isValid(idx, c)) {
        used[c] = true;
        result[idx] = givers[c];

        if (backtrack(idx + 1)) {
          return true;
        }

        used[c] = false;
      }
    }

    return false;
  }

  const success = backtrack(0);
  return success ? result : null;
}

// Fisher-Yates shuffle
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// Base64 encode/decode for private URLs
function encodeSecretToken(giverName, receiverName, receiverGroup) {
  const payload = JSON.stringify({ g: giverName, r: receiverName, rg: receiverGroup || '' });
  return btoa(unescape(encodeURIComponent(payload)));
}

function decodeSecretToken(token) {
  try {
    const json = decodeURIComponent(escape(atob(token)));
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

// Display Results
function displayResults() {
  const resultsCard = document.getElementById('resultsCard');
  resultsCard.classList.remove('hidden');

  renderShareList();
  resultsCard.scrollIntoView({ behavior: 'smooth' });
}

// Render Private Share Links List
function renderShareList() {
  const container = document.getElementById('participantsShareList');
  if (!container) return;

  const currentUrl = window.location.origin + window.location.pathname;

  container.innerHTML = secretSantaPairs.map(pair => {
    const token = encodeSecretToken(pair.giver.name, pair.receiver.name, pair.receiver.group);
    const secretLink = `${currentUrl}?santa=${token}`;
    const waText = encodeURIComponent(`🎅 Secret Santa Alert! 🎁\nHi ${pair.giver.name},\nClick here to see who your Secret Santa gift recipient is: ${secretLink}`);

    return `
      <div class="share-row">
        <div class="share-person-info">
          <span class="share-person-name">👤 ${escapeHtml(pair.giver.name)}</span>
          ${pair.giver.group ? `<span style="font-size: 0.82rem; color: #64748b;">Group: ${escapeHtml(pair.giver.group)}</span>` : ''}
        </div>
        <div class="share-actions-group">
          <a href="https://api.whatsapp.com/send?text=${waText}" target="_blank" class="btn btn-whatsapp btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0;">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.885-9.885 9.885m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
            <span>WhatsApp</span>
          </a>
          <button class="btn btn-secondary btn-sm" onclick="copyPersonalLink('${secretLink}', '${escapeHtml(pair.giver.name)}')">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span>Copy Link</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function copyPersonalLink(link, name) {
  navigator.clipboard.writeText(link).then(() => {
    showToast(`📋 Copied ${name}'s private link!`);
  }).catch(() => {
    showToast('⚠️ Failed to copy to clipboard.');
  });
}

function copyAllLinks() {
  if (secretSantaPairs.length === 0) return;

  const currentUrl = window.location.origin + window.location.pathname;
  let text = '🎅 Secret Santa Private Links 🎁\n\n';

  secretSantaPairs.forEach(pair => {
    const token = encodeSecretToken(pair.giver.name, pair.receiver.name, pair.receiver.group);
    const secretLink = `${currentUrl}?santa=${token}`;
    text += `${pair.giver.name}: ${secretLink}\n`;
  });

  navigator.clipboard.writeText(text).then(() => {
    showToast('📋 All private links copied to clipboard!');
  }).catch(() => {
    showToast('⚠️ Failed to copy links.');
  });
}

// Personal Portal Logic (When opened with ?santa=TOKEN)
function checkPersonalPortalUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('santa');
  if (!token) return false;

  const data = decodeSecretToken(token);
  if (!data || !data.g || !data.r) return false;

  portalData = data;
  currentPortalToken = token;

  // Hide the organizer card completely!
  const organizerCard = document.getElementById('organizerCard');
  if (organizerCard) organizerCard.classList.add('hidden');

  // Show only Personal Portal Card
  const portalCard = document.getElementById('personalPortalCard');
  portalCard.classList.remove('hidden');

  document.getElementById('portalGreeting').innerText = `Hello, ${data.g}! 🎅`;

  // View-Once Check: Check if this link was already opened
  const openedRecord = localStorage.getItem('opened_santa_' + token);
  if (openedRecord) {
    let parsedTime = 'earlier';
    try {
      const parsed = JSON.parse(openedRecord);
      if (parsed.time) parsedTime = parsed.time;
    } catch (e) {}

    document.getElementById('portalGiftBoxWrapper').classList.add('hidden');
    document.getElementById('portalAlreadyOpenedBox').classList.remove('hidden');
    document.getElementById('openedTimestamp').innerText = parsedTime;
    return true;
  }

  return true;
}

// Holiday Chime Synthesizer (Native Web Audio API)
function playHolidayChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    // Festive arpeggio notes: C5, E5, G5, C6
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const startTime = ctx.currentTime + i * 0.12;
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.75);
    });
  } catch (e) {
    // Audio context may be restricted by browser policy before user interaction
  }
}

// Celebration Confetti Explosion
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#ef4444', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#ffffff'];
  const particleCount = 100;

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.7) * 18 - 4,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      opacity: 1,
      shape: Math.random() > 0.3 ? 'rect' : 'circle'
    });
  }

  let animationId;
  function updateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.45; // gravity
      p.vx *= 0.98; // air resistance
      p.rotation += p.vRot;
      p.opacity -= 0.008;

      if (p.opacity > 0 && p.y < canvas.height) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.4);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    });

    if (alive) {
      animationId = requestAnimationFrame(updateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationId);
    }
  }

  updateConfetti();
}

function openPortalGift() {
  if (!portalData) return;

  const boxEl = document.getElementById('presentBoxElement');
  const giftCard = document.getElementById('portalGiftBox');
  const giftWrapper = document.getElementById('portalGiftBoxWrapper');
  const resultBox = document.getElementById('portalResultBox');
  const targetName = document.getElementById('portalTargetName');
  const targetGroup = document.getElementById('portalTargetGroup');

  // Prevent multiple clicks
  if (giftCard.getAttribute('data-opening') === 'true') return;
  giftCard.setAttribute('data-opening', 'true');

  // 1. Play Holiday Chime
  playHolidayChime();

  // 2. Start Excitement Wobble/Shake
  if (boxEl) boxEl.classList.add('wobble');

  // 3. Open Lid and Blast Confetti after 500ms
  setTimeout(() => {
    if (boxEl) {
      boxEl.classList.remove('wobble');
      boxEl.classList.add('open');
    }
    launchConfetti();
  }, 500);

  // 4. Reveal Recipient Card after lid opens
  setTimeout(() => {
    giftWrapper.classList.add('hidden');

    targetName.innerText = portalData.r;
    if (portalData.rg) {
      targetGroup.innerText = `Group: ${portalData.rg}`;
      targetGroup.style.display = 'inline-block';
    } else {
      targetGroup.style.display = 'none';
    }

    resultBox.classList.remove('hidden');
    resultBox.classList.add('celebrate');
    showToast('🎉 Your Secret Santa match is revealed!');

    // Mark link as opened (View-Once lock)
    if (currentPortalToken) {
      const now = new Date();
      const formattedDate = now.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }) + ' at ' + now.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
      });
      try {
        localStorage.setItem('opened_santa_' + currentPortalToken, JSON.stringify({ time: formattedDate }));
      } catch (e) {}
    }
  }, 950);
}

// Toast notification
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.innerText = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Snow generation
function createSnowflakes() {
  const container = document.getElementById('snow-container');
  if (!container) return;
  const flakeCount = 35;
  const chars = ['❄', '❅', '❆', '•'];

  for (let i = 0; i < flakeCount; i++) {
    const flake = document.createElement('div');
    flake.classList.add('snowflake');
    flake.innerText = chars[Math.floor(Math.random() * chars.length)];
    flake.style.left = Math.random() * 100 + 'vw';
    flake.style.fontSize = (Math.random() * 14 + 10) + 'px';
    flake.style.animationDuration = (Math.random() * 6 + 6) + 's';
    flake.style.animationDelay = (Math.random() * 5) + 's';
    flake.style.opacity = Math.random() * 0.7 + 0.3;
    container.appendChild(flake);
  }
}

// Init
window.addEventListener('DOMContentLoaded', () => {
  createSnowflakes();
  const isPortal = checkPersonalPortalUrl();
  if (!isPortal) {
    loadSavedData();
  }
});
