'use strict';

// State Management
let dirHandle = null;
let cropper = null;
let selectedFamilyMember = null;
let isWorkspaceConnected = false;

// Audio State
let audioContext = null;
let mediaStream = null;
let processorNode = null;
let micSourceNode = null;
let analyserNode = null;

let isRecording = false;
let isPlaying = false;

let audioSamples = [];
let recordingLength = 0;
let recordingTimerInterval = null;
let recordingStartTime = 0;
let recordedWavBlob = null;
let previewAudio = null;

// UI Elements
const btnConnect = document.getElementById('btnConnect');
const connectModal = document.getElementById('connectModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnSelectDirectory = document.getElementById('btnSelectDirectory');

const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const cropperWorkspace = document.getElementById('cropperWorkspace');
const imageToCrop = document.getElementById('imageToCrop');

const btnZoomIn = document.getElementById('btnZoomIn');
const btnZoomOut = document.getElementById('btnZoomOut');
const btnRotateLeft = document.getElementById('btnRotateLeft');
const btnRotateRight = document.getElementById('btnRotateRight');
const btnResetCropper = document.getElementById('btnResetCropper');

const btnRecord = document.getElementById('btnRecord');
const btnPlayAudio = document.getElementById('btnPlayAudio');
const btnDeleteAudio = document.getElementById('btnDeleteAudio');
const recordingTimer = document.getElementById('recordingTimer');
const waveformCanvas = document.getElementById('waveformCanvas');

const familyGrid = document.getElementById('familyGrid');

const btnSaveBoth = document.getElementById('btnSaveBoth');
const btnSaveImageOnly = document.getElementById('btnSaveImageOnly');
const btnSaveAudioOnly = document.getElementById('btnSaveAudioOnly');
const toastContainer = document.getElementById('toastContainer');

// Canvas visualizer setup
const canvasCtx = waveformCanvas.getContext('2d');
let animationFrameId = null;

// Fallback Family Member Data (in case data.js is blocked or doesn't load)
const FALLBACK_FAMILY = [
  { key: 'mommy',    emoji: '👩', ru: 'Мама', en: 'Mommy' },
  { key: 'daddy',    emoji: '👨', ru: 'Папа', en: 'Daddy' },
  { key: 'arseniy',  emoji: '👦', ru: 'Арсений', en: 'Arseniy' },
  { key: 'kirill',   emoji: '🧒', ru: 'Кирилл', en: 'Kirill' },
  { key: 'ulyana',   emoji: '👧', ru: 'Ульяна', en: 'Ulyana' },
  { key: 'sophia',   emoji: '👧', ru: 'София', en: 'Sophia' },
  { key: 'granny',   emoji: '👵', ru: 'Бабушка', en: 'Granny' },
  { key: 'granddad', emoji: '👴', ru: 'Дедушка', en: 'Granddad' },
];

window.addEventListener('DOMContentLoaded', () => {
  initFamilyGrid();
  initFileUploader();
  initAudioEvents();
  initSaveControls();
  drawFlatLine();
});

// Toast system
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
    <p>${message}</p>
  `;
  toastContainer.appendChild(toast);
  
  // Slide in and auto-remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function updateSaveButtonsState() {
  const hasImage = (cropper !== null);
  const hasAudio = (recordedWavBlob !== null);
  const hasSelection = (selectedFamilyMember !== null);

  btnSaveBoth.disabled = !hasSelection || (!hasImage || !hasAudio);
  btnSaveImageOnly.disabled = !hasSelection || !hasImage;
  btnSaveAudioOnly.disabled = !hasSelection || !hasAudio;

  // Toggle selection hint
  const selectionHint = document.getElementById('selectionHint');
  if (selectionHint) {
    selectionHint.style.display = hasSelection ? 'none' : 'flex';
  }
}

// ------------------------------------------------------------- Family Selection
function initFamilyGrid() {
  const FAMILY_ICONS = {
    mommy: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="4"></circle><path d="M12 14c-4.42 0-8 2-8 5.5V21h16v-1.5c0-3.5-3.58-5.5-8-5.5z"></path><path d="M9 10a3 3 0 0 1 6 0"></path></svg>`,
    daddy: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="4"></circle><path d="M12 14c-4.42 0-8 2-8 5.5V21h16v-1.5c0-3.5-3.58-5.5-8-5.5z"></path><path d="M12 14v2"></path></svg>`,
    arseniy: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="4"></circle><path d="M12 14c-4 0-7 2-7 5v2h14v-2c0-3-3-5-7-5z"></path><path d="M10 7c.5-1 2-1 2.5 0"></path></svg>`,
    kirill: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="3.5"></circle><path d="M12 13.5c-3 0-5.5 1.5-5.5 4V20h11v-2.5c0-2.5-2.5-4-5.5-4z"></path></svg>`,
    ulyana: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="4"></circle><path d="M12 14c-4 0-7 2-7 5v2h14v-2c0-3-3-5-7-5z"></path><path d="M5 8c0 3 3 1.5 3 1.5s0-3-3-3.5zM19 8c0 3-3 1.5-3 1.5s0-3 3-3.5z"></path></svg>`,
    sophia: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="3.5"></circle><path d="M12 13.5c-3 0-5.5 1.5-5.5 4V20h11v-2.5c0-2.5-2.5-4-5.5-4z"></path><path d="M7.5 9c0 1.5 1.5.5 1.5.5s0-1.5-1.5-1.5zm9 0c0 1.5-1.5.5-1.5.5s0-1.5 1.5-1.5z"></path></svg>`,
    granny: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="3.5"></circle><path d="M12 14.5c-4 0-7 2-7 5v1.5h14V19.5c0-3-3-5-7-5z"></path><circle cx="12" cy="6" r="1.5"></circle><path d="M9 11h6"></path></svg>`,
    granddad: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="3.5"></circle><path d="M12 14.5c-4 0-7 2-7 5v1.5h14V19.5c0-3-3-5-7-5z"></path><path d="M10 11.5c1 .5 3 .5 4 0"></path><line x1="9" y1="10" x2="15" y2="10"></line></svg>`
  };

  // Use DATA.family if loaded from data.js, otherwise use FALLBACK_FAMILY
  const members = (typeof DATA !== 'undefined' && DATA.family) ? DATA.family : FALLBACK_FAMILY;
  
  familyGrid.innerHTML = '';
  members.forEach(member => {
    const card = document.createElement('div');
    card.className = 'family-card';
    card.dataset.key = member.key;
    
    // We try to figure out names in both English and Russian
    const nameRu = member.ru || member.ruName || member.key;
    const nameEn = member.en || member.enLabel || member.key.toUpperCase();
    
    const svgIcon = FAMILY_ICONS[member.key] || `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"></circle><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path></svg>`;

    card.innerHTML = `
      <div class="family-icon">${svgIcon}</div>
      <div class="name-ru">${nameRu}</div>
      <div class="name-en">${nameEn}</div>
    `;
    card.addEventListener('click', () => {
      // Toggle selection
      document.querySelectorAll('.family-card').forEach(c => c.classList.remove('selected'));
      
      if (selectedFamilyMember === member.key) {
        selectedFamilyMember = null;
      } else {
        selectedFamilyMember = member.key;
        card.classList.add('selected');
      }
      
      updateSaveButtonsState();
    });
    
    familyGrid.appendChild(card);
  });
}
// ------------------------------------------------------------- File Uploader & Cropper
function initFileUploader() {
  // Trigger file select only if the click did not originate from the file input itself
  dropzone.addEventListener('click', (e) => {
    if (e.target !== fileInput) {
      fileInput.click();
    }
  });

  // Stop propagation on file input clicks to prevent double-click bubble looping
  fileInput.addEventListener('click', (e) => {
    e.stopPropagation();
  });

  // Drag over styling
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleImageFile(files[0]);
    }
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleImageFile(e.target.files[0]);
    }
  });  // Cropper Controls
  btnZoomIn.addEventListener('click', () => cropper && cropper.zoom(0.1));
  btnZoomOut.addEventListener('click', () => cropper && cropper.zoom(-0.1));
  btnRotateLeft.addEventListener('click', () => cropper && cropper.rotate(-90));
  btnRotateRight.addEventListener('click', () => cropper && cropper.rotate(90));
  btnResetCropper.addEventListener('click', () => {
    if (cropper) {
      cropper.reset();
      showToast('Cropper workspace reset', 'info');
    }
  });
}

function handleImageFile(file) {
  if (!file.type.startsWith('image/')) {
    showToast('Invalid file format. Please select an image.', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    // Show Workspace and destroy previous instance if any
    dropzone.style.display = 'none';
    cropperWorkspace.style.display = 'flex';
    
    if (cropper) {
      cropper.destroy();
    }
    
    imageToCrop.src = e.target.result;
    
    // Initialize Cropper
    cropper = new Cropper(imageToCrop, {
      aspectRatio: 1, // Strict square aspect ratio
      viewMode: 1,
      dragMode: 'move',
      autoCropArea: 0.85,
      background: false,
      responsive: true,
      ready: () => {
        showToast('Image uploaded successfully. Zoom or rotate to adjust crop.', 'info');
        updateSaveButtonsState();
      }
    });
  };
  reader.readAsDataURL(file);
}

// ------------------------------------------------------------- Audio Recording & Visualizer
function initAudioEvents() {
  btnRecord.addEventListener('click', () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  });

  btnPlayAudio.addEventListener('click', () => {
    if (isPlaying) {
      stopPreview();
    } else {
      startPreview();
    }
  });

  btnDeleteAudio.addEventListener('click', () => {
    clearAudioRecording();
  });
}

async function startRecording() {
  if (isPlaying) stopPreview();
  
  audioSamples = [];
  recordingLength = 0;
  
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    micSourceNode = audioContext.createMediaStreamSource(mediaStream);
    
    // Analyser node for waveform rendering
    analyserNode = audioContext.createAnalyser();
    analyserNode.fftSize = 2048;
    micSourceNode.connect(analyserNode);

    // Audio capture processor (4096 samples block, 1 channel)
    processorNode = audioContext.createScriptProcessor(4096, 1, 1);
    processorNode.onaudioprocess = (e) => {
      if (!isRecording) return;
      const input = e.inputBuffer.getChannelData(0);
      audioSamples.push(new Float32Array(input));
      recordingLength += input.length;
    };
    
    micSourceNode.connect(processorNode);
    processorNode.connect(audioContext.destination);
    
    isRecording = true;
    btnRecord.classList.add('recording');
    btnRecord.querySelector('.record-label').textContent = 'Stop';
    
    btnPlayAudio.disabled = true;
    btnDeleteAudio.disabled = true;
    
    // Recording timer
    recordingStartTime = Date.now();
    recordingTimerInterval = setInterval(() => {
      const duration = (Date.now() - recordingStartTime) / 1000;
      recordingTimer.textContent = duration.toFixed(1) + 's';
    }, 100);

    // Run realtime oscilloscope visualization
    visualizeRecording();
    showToast('Recording started. Speak clearly into your mic.', 'info');
  } catch (err) {
    console.error(err);
    showToast('Failed to access microphone: ' + err.message, 'error');
  }
}

function stopRecording() {
  if (!isRecording) return;

  isRecording = false;
  btnRecord.classList.remove('recording');
  btnRecord.querySelector('.record-label').textContent = 'Record';
  
  clearInterval(recordingTimerInterval);

  // Close media tracks
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
  }

  // Disconnect web audio nodes
  if (processorNode) processorNode.disconnect();
  if (micSourceNode) micSourceNode.disconnect();
  
  // Encode samples to PCM WAV
  const flattened = flattenAudioSamples(audioSamples, recordingLength);
  recordedWavBlob = encodeWAV(flattened, audioContext.sampleRate);
  
  // Create HTML Audio element for preview
  const audioUrl = URL.createObjectURL(recordedWavBlob);
  previewAudio = new Audio(audioUrl);
  previewAudio.addEventListener('ended', () => {
    stopPreview();
  });

  btnPlayAudio.disabled = false;
  btnDeleteAudio.disabled = false;
  
  showToast('Voice recorded successfully! Total size: ' + (recordedWavBlob.size / 1024).toFixed(1) + ' KB', 'success');
  updateSaveButtonsState();
}

function startPreview() {
  if (!previewAudio) return;

  isPlaying = true;
  btnPlayAudio.classList.add('playing');
  btnPlayAudio.innerHTML = '<span class="play-icon">■</span> Stop Preview';
  btnRecord.disabled = true;
  
  previewAudio.play().catch(err => {
    console.error(err);
    stopPreview();
  });
}

function stopPreview() {
  if (!isPlaying || !previewAudio) return;
  
  previewAudio.pause();
  previewAudio.currentTime = 0;
  
  isPlaying = false;
  btnPlayAudio.classList.remove('playing');
  btnPlayAudio.innerHTML = '<span class="play-icon">▶</span> Play Preview';
  btnRecord.disabled = false;
}

function clearAudioRecording() {
  stopPreview();
  
  audioSamples = [];
  recordingLength = 0;
  recordedWavBlob = null;
  previewAudio = null;
  
  btnPlayAudio.disabled = true;
  btnDeleteAudio.disabled = true;
  recordingTimer.textContent = '00.0s';
  
  drawFlatLine();
  showToast('Recording cleared.', 'info');
  updateSaveButtonsState();
}

// ------------------------------------------------------------- Audio Encoding Helpers (WAV)
function flattenAudioSamples(chunks, totalLength) {
  const result = new Float32Array(totalLength);
  let offset = 0;
  for (let i = 0; i < chunks.length; i++) {
    result.set(chunks[i], offset);
    offset += chunks[i].length;
  }
  return result;
}

function writeUTFBytes(dataView, offset, string) {
  for (let i = 0; i < string.length; i++) {
    dataView.setUint8(offset + i, string.charCodeAt(i));
  }
}

function encodeWAV(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  // RIFF identifier
  writeUTFBytes(view, 0, 'RIFF');
  // File length
  view.setUint32(4, 36 + samples.length * 2, true);
  // RIFF type
  writeUTFBytes(view, 8, 'WAVE');
  // Format chunk identifier
  writeUTFBytes(view, 12, 'fmt ');
  // Format chunk length
  view.setUint32(16, 16, true);
  // Sample format (1 = PCM)
  view.setUint16(20, 1, true);
  // Channel count (1 = mono)
  view.setUint16(22, 1, true);
  // Sample rate
  view.setUint32(24, sampleRate, true);
  // Byte rate (sampleRate * blockAlign)
  view.setUint32(28, sampleRate * 2, true);
  // Block align (channels * bytesPerSample)
  view.setUint16(32, 2, true);
  // Bits per sample (16-bit PCM)
  view.setUint16(34, 16, true);
  // Data chunk identifier
  writeUTFBytes(view, 36, 'data');
  // Data chunk length
  view.setUint32(40, samples.length * 2, true);

  // Write actualPCM Float32 samples converted to Int16
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    let s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }

  return new Blob([view], { type: 'audio/wav' });
}

// ------------------------------------------------------------- Waveform Visualizer
function drawFlatLine() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  
  // Set canvas size matching CSS layout with fallbacks
  const width = waveformCanvas.offsetWidth || 300;
  const height = waveformCanvas.offsetHeight || 120;
  waveformCanvas.width = width;
  waveformCanvas.height = height;
  
  canvasCtx.fillStyle = '#090d16';
  canvasCtx.fillRect(0, 0, width, height);
  
  canvasCtx.lineWidth = 2;
  canvasCtx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
  canvasCtx.beginPath();
  canvasCtx.moveTo(0, height / 2);
  canvasCtx.lineTo(width, height / 2);
  canvasCtx.stroke();
}

function visualizeRecording() {
  // Resize canvas matching layout with fallbacks
  const width = waveformCanvas.offsetWidth || 300;
  const height = waveformCanvas.offsetHeight || 120;
  waveformCanvas.width = width;
  waveformCanvas.height = height;
  
  const bufferLength = analyserNode.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  
  function draw() {
    if (!isRecording) return;
    
    animationFrameId = requestAnimationFrame(draw);
    analyserNode.getByteTimeDomainData(dataArray);
    
    canvasCtx.fillStyle = '#090d16';
    canvasCtx.fillRect(0, 0, width, height);
    
    canvasCtx.lineWidth = 3;
    
    // Beautiful linear gradient
    const gradient = canvasCtx.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, '#8b5cf6');
    gradient.addColorStop(0.5, '#ec4899');
    gradient.addColorStop(1, '#8b5cf6');
    
    canvasCtx.strokeStyle = gradient;
    canvasCtx.beginPath();
    
    const sliceWidth = width * 1.0 / bufferLength;
    let x = 0;
    
    for (let i = 0; i < bufferLength; i++) {
      const v = dataArray[i] / 128.0;
      const y = v * height / 2;
      
      if (i === 0) {
        canvasCtx.moveTo(x, y);
      } else {
        canvasCtx.lineTo(x, y);
      }
      x += sliceWidth;
    }
    
    canvasCtx.lineTo(width, height / 2);
    canvasCtx.stroke();
  }
  
  draw();
}

// ------------------------------------------------------------- Saving Actions
function initSaveControls() {
  btnSaveBoth.addEventListener('click', async () => {
    await saveAssets(true, true);
  });

  btnSaveImageOnly.addEventListener('click', async () => {
    await saveAssets(true, false);
  });

  btnSaveAudioOnly.addEventListener('click', async () => {
    await saveAssets(false, true);
  });
}function updateSaveButtonsState() {
  const hasImage = (cropper !== null);
  const hasAudio = (recordedWavBlob !== null);
  const hasSelection = (selectedFamilyMember !== null);

  btnSaveBoth.disabled = !hasSelection || (!hasImage || !hasAudio);
  btnSaveImageOnly.disabled = !hasSelection || !hasImage;
  btnSaveAudioOnly.disabled = !hasSelection || !hasAudio;

  const selectionHint = document.getElementById('selectionHint');
  if (selectionHint) {
    selectionHint.style.display = hasSelection ? 'none' : 'flex';
  }
}
async function saveAssets(saveImage, saveAudio) {
  if (!selectedFamilyMember) {
    showToast('Please select a family member first.', 'error');
    return;
  }

  let imageBlob = null;
  if (saveImage && cropper) {
    imageBlob = await new Promise(resolve => {
      const canvas = cropper.getCroppedCanvas({
        width: 512,
        height: 512,
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high'
      });
      canvas.toBlob(blob => resolve(blob), 'image/jpeg', 0.9);
    });
  }

  const audioBlob = saveAudio ? recordedWavBlob : null;

  const formData = new FormData();
  if (saveImage && imageBlob) {
    formData.append('image', imageBlob, `${selectedFamilyMember}.jpeg`);
  }
  if (saveAudio && audioBlob) {
    formData.append('audio', audioBlob, `${selectedFamilyMember}.wav`);
  }

  try {
    const response = await fetch('http://localhost:3042/upload', {
      method: 'POST',
      body: formData
    });
    
    if (response.ok) {
      showToast(`Successfully saved assets for "${selectedFamilyMember}" via backend!`, 'success');
    } else {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Server returned an error');
    }
  } catch (err) {
    console.error(err);
    showToast('Error uploading files: ' + err.message, 'error');
  }
}

const OPENROUTER_API_KEY = (typeof window !== 'undefined' && window.OPENROUTER_API_KEY) || '';

// Tab Logic
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// General Assets Generator Logic
const btnGenerate = document.getElementById('btnGenerate');
const genModel = document.getElementById('genModel');
const genPrompt = document.getElementById('genPrompt');
const genCategory = document.getElementById('genCategory');
const genItemKey = document.getElementById('genItemKey');
const genSpinner = document.getElementById('genSpinner');
const genBtnText = document.getElementById('genBtnText');
const genImage = document.getElementById('genImage');
const genPlaceholder = document.getElementById('genPlaceholder');
const btnSaveGen = document.getElementById('btnSaveGen');

let currentGenBlob = null;

// Fetch OpenRouter Models

function itemsFor(cat) {
  if (cat === 'animals') return DATA.animals;
  if (cat === 'colors') return DATA.colors;
  if (cat === 'shapes') return DATA.shapes;
  if (DATA.topics && DATA.topics[cat]) return DATA.topics[cat];
  return [];
}

// colors (swatch) and shapes (SVG) have an intrinsic button icon, not an image —
// only their on-click picture is saveable.
function isIntrinsicCat(cat) {
  return cat === 'colors' || cat === 'shapes';
}

function updateGenItemKeys() {
  const cat = genCategory.value;
  const items = itemsFor(cat);

  genItemKey.innerHTML = '';
  if (items && items.length > 0) {
    items.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.key;
      let text = item.key;
      if (item.en && item.ru) text += ` (${item.en} / ${item.ru})`;
      if (item.emoji) text = item.emoji + ' ' + text;
      opt.textContent = text;
      genItemKey.appendChild(opt);
    });
  } else {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = 'No items found';
    genItemKey.appendChild(opt);
  }
}

genCategory.addEventListener('change', updateGenItemKeys);
updateGenItemKeys(); // Initial call

// ------------------------------------------------------------- Art styles
// Each style carries a detailed description that steers BOTH the manual prompt
// and the Auto-write model. Toddler-safe constraints (single object, white bg,
// no text) are added by buildPrompt(), so descriptions here capture only the look.
const genStyle = document.getElementById('genStyle');
const LS_STYLE = 'fe-style';

const STYLES = [
  { key: 'vector', label: '🟦 Вектор / Flat vector',
    desc: 'flat vector illustration, thick soft rounded outlines, bright cheerful flat colors, simple bold shapes, minimal shading, clean and modern' },
  { key: 'cartoon3d', label: '🧊 Объёмный мультик / 3D cartoon',
    desc: 'soft 3D rendered cartoon, smooth rounded shapes, gentle shading, big friendly eyes, glossy Pixar-like look, soft studio lighting' },
  { key: 'photo', label: '📷 Фотореалистичный / Photorealistic',
    desc: 'a real, lifelike color photograph of the actual real subject, shot on a DSLR, real-world materials and textures, soft natural lighting, sharp focus, high detail — a genuine photograph, NOT a toy, NOT a plush, NOT a stuffed animal, NOT clay, NOT a cartoon or illustration or render' },
  { key: 'photo_scene', label: '📸 Фото-сценка / Photo in real life', scene: true,
    desc: 'a real, lifelike DSLR photograph of the subject in its natural everyday setting, with the subject large, sharp and unmistakably in the foreground while a warm child-friendly scene surrounds it — for example a toddler’s hand playing with a toy car on a nursery floor, or a cow standing in a sunny farm meadow; soft natural light, shallow depth of field with the background gently blurred — a genuine photograph, NOT a catalog shot on a plain background, NOT staged studio product photography, NOT a cartoon, illustration or render' },
  { key: 'lego', label: '🧱 Лего / LEGO bricks',
    desc: 'built entirely from colorful LEGO bricks, glossy plastic studs, blocky toy construction, playful and chunky' },
  { key: 'plasticine', label: '🎨 Пластилин / Plasticine',
    desc: 'handmade claymation / plasticine style, soft modeling-clay texture with visible fingerprints, rounded chunky forms, bright clay colors, soft light' },
  { key: 'crayon', label: '🖍️ Детский рисунок / Child drawing',
    desc: 'naive child crayon drawing, wobbly hand-drawn lines, uneven bright crayon coloring, simple and charming, on white paper' },
  { key: 'comic', label: '💥 Комикс / Comic',
    desc: 'cartoon comic-book style, bold black ink outlines, flat cel shading, vibrant colors, subtle halftone dots, fun and dynamic' },
  { key: 'watercolor', label: '💧 Акварель / Watercolor',
    desc: 'soft watercolor painting, gentle color washes, light paper texture, dreamy warm pastel tones' },
  { key: 'plush', label: '🧸 Мягкая игрушка / Plush toy',
    desc: 'soft plush felt toy, stitched fabric seams, fuzzy material, huggable rounded shapes' },
  { key: 'papercut', label: '✂️ Аппликация / Paper cut',
    desc: 'layered paper cut-out collage, colored construction paper, soft drop shadows between layers, simple flat shapes' },
  { key: 'pixel', label: '👾 Пиксель-арт / Pixel art',
    desc: 'cute chunky 16-bit pixel-art sprite, blocky pixels, limited bright retro palette, video-game look' },
];

STYLES.forEach((s) => {
  const opt = document.createElement('option');
  opt.value = s.key;
  opt.textContent = s.label;
  genStyle.appendChild(opt);
});
const savedStyle = localStorage.getItem(LS_STYLE);
if (savedStyle && STYLES.some((s) => s.key === savedStyle)) genStyle.value = savedStyle;

function currentStyle() {
  return STYLES.find((s) => s.key === genStyle.value) || STYLES[0];
}

// ------------------------------------------------------------- Variety hints
// Identical prompts make image models converge on the stereotype (every horse
// brown, every dog the same breed). Each prefill / Auto-write gets a random
// combination of safe, realism-preserving variation axes, so the up-to-5
// variants per word actually look different.
const VARIETY = {
  look: [
    'give the subject a less common natural colour or pattern — explicitly NOT the most stereotypical one',
    'pick an unusual but realistic breed or variety of the subject',
    'give the subject distinctive natural markings or details',
    'show a young / baby version of the subject',
    'use a colour scheme different from the most common depiction of the subject',
  ],
  pose: [
    'the subject is standing calmly',
    'the subject is sitting or resting',
    'the subject is in gentle motion',
    'the subject is playing or being used',
    'the subject looks toward the viewer',
  ],
  view: [
    'side view',
    'three-quarter view',
    'front view',
    'slightly elevated camera angle',
    'eye-level close-up',
  ],
};

function varietyHint() {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  return `${pick(VARIETY.look)}; ${pick(VARIETY.pose)}; ${pick(VARIETY.view)}`;
}

// ------------------------------------------------------------- Image format / aspect ratio
const genFormat = document.getElementById('genFormat');
const LS_FORMAT = 'fe-format';

const FORMATS = [
  { v: '1:1',  label: 'Square 1:1',    phrase: 'square 1:1 aspect ratio' },
  { v: '4:3',  label: 'Landscape 4:3', phrase: 'landscape 4:3 aspect ratio' },
  { v: '3:4',  label: 'Portrait 3:4',  phrase: 'portrait 3:4 aspect ratio' },
  { v: '16:9', label: 'Wide 16:9',     phrase: 'wide 16:9 aspect ratio' },
  { v: '9:16', label: 'Tall 9:16',     phrase: 'tall 9:16 aspect ratio' },
  { v: '3:2',  label: 'Photo 3:2',     phrase: '3:2 photo aspect ratio' },
];

if (genFormat) {
  FORMATS.forEach((f) => {
    const opt = document.createElement('option');
    opt.value = f.v;
    opt.textContent = f.label;
    genFormat.appendChild(opt);
  });
  const savedFormat = localStorage.getItem(LS_FORMAT);
  if (savedFormat && FORMATS.some((f) => f.v === savedFormat)) genFormat.value = savedFormat;
  genFormat.addEventListener('change', () => {
    localStorage.setItem(LS_FORMAT, genFormat.value);
    prefillPrompt();
  });
}

function currentFormat() {
  return FORMATS.find((f) => f.v === (genFormat && genFormat.value)) || FORMATS[0];
}

function buildPrompt(name, style) {
  // Scene styles put the subject in a real-life situation; object styles isolate
  // it on a plain background. The composition line must match the style.
  const intro = style.scene
    ? `A real-life scene featuring ${name} for a toddler's picture-learning game.`
    : `A single ${name} for a toddler's picture-learning game.`;
  const comp = style.scene
    ? `The ${name} must be in the foreground — large, sharp and instantly recognizable; keep the scene simple and uncluttered around it, child-appropriate and not scary, no text, no watermark, no border.`
    : `One object only, centered on a plain white background, child-appropriate and not scary, no text, no watermark, no border.`;
  return `${intro} Style (most important, follow exactly): ${style.desc}. ${comp} Variety (do not repeat previous generations): ${varietyHint()} — while keeping ${name} instantly recognizable to a small child. Image in ${currentFormat().phrase}.`;
}

function prefillPrompt() {
  const name = currentItemName();
  if (name) genPrompt.value = buildPrompt(name, currentStyle());
}

// 🎲 — same item & style, new random variety hint
const btnRollPrompt = document.getElementById('btnRollPrompt');
if (btnRollPrompt) btnRollPrompt.addEventListener('click', prefillPrompt);

genStyle.addEventListener('change', () => {
  localStorage.setItem(LS_STYLE, genStyle.value);
  prefillPrompt();
});

// Which slots a save writes to: icon = <key>.png (button), image = <key>_photo.png
// (big on-click picture). Either or both; remembered across reloads (default both).
const genUpdateIcon = document.getElementById('genUpdateIcon');
const genUpdateImage = document.getElementById('genUpdateImage');
const genAddVariant = document.getElementById('genAddVariant');
const LS_UPDATE_ICON = 'fe-update-icon';
const LS_UPDATE_IMAGE = 'fe-update-image';
if (genUpdateIcon) {
  genUpdateIcon.checked = localStorage.getItem(LS_UPDATE_ICON) !== 'off';
  genUpdateIcon.addEventListener('change', () => {
    localStorage.setItem(LS_UPDATE_ICON, genUpdateIcon.checked ? 'on' : 'off');
  });
}
if (genUpdateImage) {
  genUpdateImage.checked = localStorage.getItem(LS_UPDATE_IMAGE) !== 'off';
  genUpdateImage.addEventListener('change', () => {
    localStorage.setItem(LS_UPDATE_IMAGE, genUpdateImage.checked ? 'on' : 'off');
  });
}

// For colors/shapes the icon is intrinsic, so disable "Update icon" there.
function syncSaveScopeForCategory() {
  if (!genUpdateIcon) return;
  const intrinsic = isIntrinsicCat(genCategory.value);
  genUpdateIcon.disabled = intrinsic;
  genUpdateIcon.checked = intrinsic ? false : (localStorage.getItem(LS_UPDATE_ICON) !== 'off');
  const label = genUpdateIcon.closest('.save-scope');
  if (label) label.classList.toggle('is-disabled', intrinsic);
}

genItemKey.addEventListener('change', prefillPrompt);
genCategory.addEventListener('change', prefillPrompt); // runs after updateGenItemKeys
genCategory.addEventListener('change', syncSaveScopeForCategory);
syncSaveScopeForCategory(); // initial
prefillPrompt(); // initial fill


// Re-encode an image blob to the target format, downscaled to maxDim so the
// game never ships megabyte-sized files: icons → PNG ≤512px, photos → JPEG ≤800px.
async function encodeImage(blob, { type = 'image/png', maxDim = 512, quality = 0.85 } = {}) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Fresh copy of the game's image manifest (variants per item)
async function fetchManifest() {
  try {
    const r = await fetch('/toddler-game/assets/manifest.json?_=' + Date.now());
    return r.ok ? await r.json() : {};
  } catch (e) { return {}; }
}

async function fetchModels() {
  try {
    const res = await fetch('https://openrouter.ai/api/v1/models');
    const json = await res.json();
    
    // Filter models that support image output
    const imageModels = json.data.filter(m => 
      m.architecture && 
      m.architecture.output_modalities && 
      m.architecture.output_modalities.includes('image')
    );
    
    genModel.innerHTML = '';
    if (imageModels.length === 0) {
      const opt = document.createElement('option');
      opt.value = 'google/imagen-3-fast';
      opt.textContent = 'Google: Imagen 3 Fast (Fallback)';
      genModel.appendChild(opt);
    } else {
      imageModels.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.name;
        // Optionally sort or prioritize some
        genModel.appendChild(opt);
      });
    }
  } catch (err) {
    console.error('Failed to fetch models', err);
    genModel.innerHTML = '<option value="google/imagen-3-fast">Google: Imagen 3 Fast (Fallback)</option>';
  }
  // Restore the previously chosen image model if it is still in the list
  const savedImage = localStorage.getItem(LS_IMAGE_MODEL);
  if (savedImage && [...genModel.options].some(o => o.value === savedImage)) {
    genModel.value = savedImage;
  }
}
fetchModels();

// Reset Logic
const btnResetGen = document.getElementById('btnResetGen');
if (btnResetGen) {
  btnResetGen.addEventListener('click', () => {
    // Clear only the generated result. Deliberately KEEP the chosen category &
    // item: resetting the category to "animals" while the item dropdown still
    // showed the previous category's items was what silently misfiled saves
    // (e.g. transport items into assets/animals/).
    genImage.src = '';
    genImage.style.display = 'none';
    genPlaceholder.style.display = 'flex';
    btnSaveGen.disabled = true;
    currentGenBlob = null;
    prefillPrompt(); // restore the prompt for the current item + style
  });
}


btnGenerate.addEventListener('click', async () => {
  if (!genPrompt.value.trim()) {
    showToast('Please enter a prompt first', 'error');
    return;
  }
  
  btnGenerate.disabled = true;
  genSpinner.style.display = 'inline-block';
  genBtnText.textContent = 'Generating...';
  
  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: genModel.value,
        modalities: ['image', 'text'], // ask the model to actually return an image
        messages: [{
          role: 'user',
          content: genPrompt.value
        }]
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Generation failed');

    const message = (data.choices && data.choices[0] && data.choices[0].message) || {};
    let blob = null;

    // Preferred path: OpenRouter returns generated images in message.images[] as data URLs
    const imgData = message.images && message.images[0] && message.images[0].image_url && message.images[0].image_url.url;
    if (imgData) {
      blob = await (await fetch(imgData)).blob();
    } else {
      // Fallback: some models emit a plain image URL inside the text content
      const content = typeof message.content === 'string'
        ? message.content
        : (Array.isArray(message.content) ? message.content.map(c => c.text || '').join(' ') : '');
      const urlMatch = content.match(/https?:\/\/[^\s"'<>\)]+/);
      if (!urlMatch) {
        console.error('Unexpected response:', data);
        throw new Error('This model returned no image. Pick an image-capable model from the list.');
      }
      const imageUrl = urlMatch[0];
      try {
        blob = await (await fetch(imageUrl)).blob();
      } catch (e) {
        // CORS fallback: draw the remote image onto a canvas
        blob = await new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'Anonymous';
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            canvas.getContext('2d').drawImage(img, 0, 0);
            canvas.toBlob(resolve, 'image/png');
          };
          img.onerror = reject;
          img.src = imageUrl;
        });
      }
    }

    currentGenBlob = blob;
    
    genImage.src = URL.createObjectURL(currentGenBlob);
    genImage.style.display = 'block';
    genPlaceholder.style.display = 'none';
    
    btnSaveGen.disabled = false;
    showToast('Image generated successfully!', 'success');
  } catch (err) {
    console.error(err);
    showToast(err.message, 'error');
  } finally {
    btnGenerate.disabled = false;
    genSpinner.style.display = 'none';
    genBtnText.textContent = 'Generate with AI';
  }
});

btnSaveGen.addEventListener('click', async () => {
  if (!currentGenBlob) return;
  
  const itemKey = genItemKey.value.trim();
  if (!itemKey) {
    showToast('Please enter an Item Key (filename)', 'error');
    return;
  }
  
  const category = genCategory.value;

  // Guard against a category/item desync — never silently save to the wrong folder.
  if (!itemsFor(category).some(i => i.key === itemKey)) {
    showToast(`"${itemKey}" is not an item of "${category}". Re-pick the item.`, 'error');
    return;
  }

  // Strip any extension the user typed.
  const key = itemKey.replace(/\.(png|jpe?g|webp)$/i, '');
  // Build the target files: icon = <key>.png ≤512px; photo = <key>_photo.jpg
  // ≤800px JPEG — either overwriting the main one or added as a new variant
  // (the game shows a random variant per tap; up to 5 per word).
  const targets = []; // {fname, blob}
  try {
    btnSaveGen.disabled = true;

    // colors/shapes have an intrinsic icon (swatch/shape) — never write <key>.png for them.
    if (!isIntrinsicCat(category) && genUpdateIcon && genUpdateIcon.checked) {
      targets.push({ fname: `${key}.png`, blob: await encodeImage(currentGenBlob, { type: 'image/png', maxDim: 512 }) });
    }
    if (genUpdateImage && genUpdateImage.checked) {
      const photoBlob = await encodeImage(currentGenBlob, { type: 'image/jpeg', maxDim: 800, quality: 0.85 });
      let photoName = `${key}_photo.jpg`;
      if (genAddVariant && genAddVariant.checked) {
        const manifest = await fetchManifest();
        const existing = (manifest[category] && manifest[category][key]) || [];
        if (existing.length >= 5) {
          showToast('This item already has 5 pictures — delete one first (× on a thumbnail).', 'error');
          btnSaveGen.disabled = false;
          return;
        }
        if (existing.length > 0) {
          for (let n = 2; n <= 9; n++) {
            if (!existing.some((f) => f.includes(`_photo_${n}.`))) { photoName = `${key}_photo_${n}.jpg`; break; }
          }
        }
      }
      targets.push({ fname: photoName, blob: photoBlob });
    }
    if (targets.length === 0) {
      showToast('Tick “Update icon” and/or “Update image” first', 'error');
      btnSaveGen.disabled = false;
      return;
    }

    for (const t of targets) {
      const formData = new FormData();
      formData.append('category', category);
      formData.append('image', t.blob, t.fname);
      const response = await fetch('http://localhost:3042/upload', { method: 'POST', body: formData });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Server returned an error');
      }
    }
    showToast(`Saved to assets/${category}/ (${targets.map((t) => t.fname).join(', ')})`, 'success');
    renderCurrentAssets(); // reflect the just-saved image in the thumbnails
  } catch (err) {
    console.error(err);
    showToast('Error uploading: ' + err.message, 'error');
  } finally {
    btnSaveGen.disabled = false;
  }
});

// ------------------------------------------------------------- AI Model Settings (gear)
// Both models are configurable in the gear panel and remembered on this device.
const DEFAULT_PROMPT_MODEL = 'qwen/qwen3.7-plus';
const LS_PROMPT_MODEL = 'fe-prompt-model';
const LS_IMAGE_MODEL = 'fe-image-model';
const LS_PROMPT_TEMPLATE = 'fe-prompt-template';

// The instruction the prompt-writer model follows. {name}/{category}/{style} are
// filled in per item; editable in the gear panel.
const DEFAULT_PROMPT_TEMPLATE =
`Create a high-quality image-generation prompt for depicting "{name}" (category: "{category}") for a toddler picture-learning game.

The image must make "{name}" immediately recognizable to a very young child. Prioritize clarity, simplicity, and visual focus over artistic complexity.

Art style requirement:
Use this style exactly and consistently: "{style}".
You may adapt only when necessary:
- If "{name}" is a group, collection, or set of objects, do not force a “single object only” composition.
- If the requested style is photographic, avoid catalog/product-shot or abstract imagery. Instead, create a natural, child-friendly real-life scene.
- For photographic scenes, include toddlers interacting with or observing "{name}" whenever it fits naturally and safely. If it does not fit, omit toddlers rather than forcing them.

Composition requirements:
- The subject "{name}" should be the main focus.
- Use a clean, uncluttered background.
- Avoid confusing extra objects unless they help explain the subject.
- Make the image friendly, safe, bright, and appropriate for toddlers.
- Do not include written labels, captions, logos, watermarks, or distracting text.
- Avoid scary, unsafe, violent, or overly complex elements.

Variety requirement:
Generations must differ from each other — never default to the most stereotypical depiction (not every horse brown, not every dog the same breed). Vary natural colors, breeds/varieties, poses and camera angles while keeping "{name}" instantly recognizable to a small child. For this generation, prefer: {variety}.

Output format:
The image must be in {format}.

Return ONLY the final image-generation prompt text. Do not include explanations, notes, headings, or quotation marks.`;

const btnAiSettings = document.getElementById('btnAiSettings');
const aiSettings = document.getElementById('aiSettings');
const promptModelInput = document.getElementById('promptModel');
const promptTemplateInput = document.getElementById('promptTemplate');

if (btnAiSettings && aiSettings) {
  btnAiSettings.addEventListener('click', () => {
    const open = aiSettings.classList.toggle('open');
    btnAiSettings.classList.toggle('active', open);
    btnAiSettings.setAttribute('aria-expanded', String(open));
  });
}

if (promptModelInput) {
  promptModelInput.value = localStorage.getItem(LS_PROMPT_MODEL) || DEFAULT_PROMPT_MODEL;
  promptModelInput.addEventListener('change', () => {
    const v = promptModelInput.value.trim();
    if (v) localStorage.setItem(LS_PROMPT_MODEL, v);
    else localStorage.removeItem(LS_PROMPT_MODEL);
  });
}

function getPromptModel() {
  return (promptModelInput && promptModelInput.value.trim()) || DEFAULT_PROMPT_MODEL;
}

const LS_PROMPT_TEMPLATE_VER = 'fe-prompt-template-v';
const PROMPT_TEMPLATE_VERSION = '3'; // bump to push a new default to everyone (replaces the stored one once)

if (promptTemplateInput) {
  // One-time migration so a shipped default actually reaches devices that have an
  // older template cached in localStorage (the reason edits "did nothing").
  if (localStorage.getItem(LS_PROMPT_TEMPLATE_VER) !== PROMPT_TEMPLATE_VERSION) {
    localStorage.setItem(LS_PROMPT_TEMPLATE, DEFAULT_PROMPT_TEMPLATE);
    localStorage.setItem(LS_PROMPT_TEMPLATE_VER, PROMPT_TEMPLATE_VERSION);
  }
  promptTemplateInput.value = localStorage.getItem(LS_PROMPT_TEMPLATE) || DEFAULT_PROMPT_TEMPLATE;

  const btnSaveTemplate = document.getElementById('btnSaveTemplate');
  const btnResetTemplate = document.getElementById('btnResetTemplate');
  if (btnSaveTemplate) btnSaveTemplate.addEventListener('click', () => {
    if (!promptTemplateInput.value.trim()) promptTemplateInput.value = DEFAULT_PROMPT_TEMPLATE;
    localStorage.setItem(LS_PROMPT_TEMPLATE, promptTemplateInput.value);
    showToast('Prompt-writer instructions saved ✓', 'success');
  });
  if (btnResetTemplate) btnResetTemplate.addEventListener('click', () => {
    promptTemplateInput.value = DEFAULT_PROMPT_TEMPLATE;
    localStorage.setItem(LS_PROMPT_TEMPLATE, DEFAULT_PROMPT_TEMPLATE);
    showToast('Reset to the default instructions', 'success');
  });
}

// Visible category name (e.g. "Transport") for the prompt-writer context
function categoryLabel() {
  const opt = genCategory.selectedOptions && genCategory.selectedOptions[0];
  return opt ? opt.textContent.trim() : genCategory.value;
}

function buildAutoWritePrompt(name) {
  const tpl = (promptTemplateInput && promptTemplateInput.value.trim()) || DEFAULT_PROMPT_TEMPLATE;
  return tpl
    .split('{name}').join(name)
    .split('{category}').join(categoryLabel())
    .split('{style}').join(currentStyle().desc)
    .split('{format}').join(currentFormat().phrase)
    .split('{variety}').join(varietyHint());
}

// Remember the chosen image model across reloads
genModel.addEventListener('change', () => {
  if (genModel.value) localStorage.setItem(LS_IMAGE_MODEL, genModel.value);
});

// ------------------------------------------------------------- Prompt Auto-Writer
const btnGenPrompt = document.getElementById('btnGenPrompt');
const promptSpinner = document.getElementById('promptSpinner');
const promptBtnText = document.getElementById('promptBtnText');

function currentItemName() {
  const key = genItemKey.value;
  const item = itemsFor(genCategory.value).find(i => i.key === key);
  return item ? (item.en || item.key) : key;
}

if (btnGenPrompt) {
  btnGenPrompt.addEventListener('click', async () => {
    const name = currentItemName();
    if (!name) { showToast('Pick an item first', 'error'); return; }

    btnGenPrompt.disabled = true;
    promptSpinner.style.display = 'inline-block';
    promptBtnText.textContent = 'Writing...';

    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: getPromptModel(),
          messages: [{
            role: 'user',
            content: buildAutoWritePrompt(name)
          }]
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Prompt generation failed');
      let text = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
      text = text.trim().replace(/^["']+|["']+$/g, '');
      if (!text) throw new Error('Model returned an empty prompt');
      genPrompt.value = text;
      showToast('Prompt written! Review it, then Generate.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Prompt writer: ' + err.message, 'error');
    } finally {
      btnGenPrompt.disabled = false;
      promptSpinner.style.display = 'none';
      promptBtnText.textContent = 'Auto-write';
    }
  });
}

// ------------------------------------------------------------- Confirm dialog
const confirmOverlay = document.getElementById('confirmOverlay');
const confirmMessage = document.getElementById('confirmMessage');
const confirmOk = document.getElementById('confirmOk');
const confirmCancel = document.getElementById('confirmCancel');

function confirmDialog(message, okLabel = 'Confirm') {
  return new Promise((resolve) => {
    confirmMessage.textContent = message;
    confirmOk.textContent = okLabel;
    confirmOverlay.hidden = false;
    const done = (val) => {
      confirmOverlay.hidden = true;
      confirmOk.removeEventListener('click', onOk);
      confirmCancel.removeEventListener('click', onCancel);
      confirmOverlay.removeEventListener('click', onBackdrop);
      resolve(val);
    };
    const onOk = () => done(true);
    const onCancel = () => done(false);
    const onBackdrop = (e) => { if (e.target === confirmOverlay) done(false); };
    confirmOk.addEventListener('click', onOk);
    confirmCancel.addEventListener('click', onCancel);
    confirmOverlay.addEventListener('click', onBackdrop);
  });
}

// -------------------------------------------------- Current-in-game thumbnails
// Shows the selected item's button icon and its on-click image, each with a ×
// that resets just that slot to the default (drawing/emoji/swatch).
const currentAssets = document.getElementById('currentAssets');
let caRenderToken = 0; // guards against overlapping async renders double-appending

// True if the file at `url` is a real image (not the <=8px placeholder / missing)
function probeImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 8);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

// Compact copy of the game's shape renderer, for the intrinsic shape thumbnail.
function shapeSVG(key, color) {
  const star = (() => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 ? 19 : 42;
      p.push((50 + rad * Math.cos(a)).toFixed(1) + ',' + (53 + rad * Math.sin(a)).toFixed(1));
    }
    return p.join(' ');
  })();
  const bodies = {
    circle: '<circle cx="50" cy="50" r="38"/>',
    square: '<rect x="14" y="14" width="72" height="72" rx="10"/>',
    triangle: '<polygon points="50,12 90,84 10,84"/>',
    star: `<polygon points="${star}"/>`,
    heart: '<path d="M50 86 C 22 64, 10 46, 10 31 C 10 18, 20 10, 31 10 C 39 10, 46 14, 50 22 C 54 14, 61 10, 69 10 C 80 10, 90 18, 90 31 C 90 46, 78 64, 50 86 Z"/>',
    oval: '<ellipse cx="50" cy="50" rx="42" ry="27"/>',
    rectangle: '<rect x="8" y="26" width="84" height="48" rx="8"/>',
    diamond: '<polygon points="50,8 90,50 50,92 10,50"/>',
  };
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="${color}" stroke="rgba(0,0,0,.14)" stroke-width="3" stroke-linejoin="round">${bodies[key] || ''}</svg>`;
}

function fallbackNode(item, cat) {
  if (cat === 'colors') {
    const s = document.createElement('div');
    s.className = 'ca-swatch' + (item.light ? ' ca-swatch-light' : '');
    s.style.background = item.hex;
    return s;
  }
  if (cat === 'shapes') {
    const d = document.createElement('div');
    d.className = 'ca-shape';
    d.innerHTML = shapeSVG(item.key, item.color);
    return d;
  }
  if (typeof DRAWN_TOPICS !== 'undefined' && DRAWN_TOPICS.includes(cat)) { // fruits, toys, food: drawn in the game's style
    const d = document.createElement('div');
    d.className = 'ca-shape';
    d.innerHTML = thingSVG(item);
    return d;
  }
  const e = document.createElement('div');
  e.className = 'ca-emoji';
  e.textContent = item.emoji || '❓';
  return e;
}

function makeThumb(labelText, imgUrl, fallback, onReset) {
  const wrap = document.createElement('div');
  wrap.className = 'ca-thumb';
  const box = document.createElement('div');
  box.className = 'ca-box';
  if (imgUrl) {
    const img = new Image();
    img.className = 'ca-img';
    img.src = imgUrl;
    box.appendChild(img);
  } else {
    box.appendChild(fallback);
  }
  if (onReset) {
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'ca-x';
    x.textContent = '×';
    x.title = 'Reset to default';
    x.addEventListener('click', onReset);
    box.appendChild(x);
  }
  wrap.appendChild(box);
  const lbl = document.createElement('div');
  lbl.className = 'ca-label';
  lbl.textContent = labelText;
  wrap.appendChild(lbl);
  return wrap;
}

async function renderCurrentAssets() {
  if (!currentAssets) return;
  const token = ++caRenderToken;
  const cat = genCategory.value;
  const key = genItemKey.value;
  const item = itemsFor(cat).find((i) => i.key === key);
  if (!item) { currentAssets.innerHTML = ''; return; }

  const intrinsic = isIntrinsicCat(cat); // colors/shapes: button is a swatch/shape, not an image
  const base = `/toddler-game/assets/${cat}/${key}`;
  const bust = '?_=' + Date.now(); // reflect the latest save/reset, not a cached copy
  const btnUrl = `${base}.png`;

  const [btnReal, manifest] = await Promise.all([probeImage(btnUrl + bust), fetchManifest()]);
  if (token !== caRenderToken) return; // a newer render superseded this one
  currentAssets.innerHTML = '';

  // Button icon: for colors/shapes it is the intrinsic swatch/shape (no image, no reset).
  const buttonImg = (!intrinsic && btnReal) ? btnUrl + bust : null;
  currentAssets.appendChild(makeThumb(
    'On button',
    buttonImg,
    fallbackNode(item, cat),
    buttonImg ? () => revertSlot('button') : null,
  ));

  // On-click pictures: every variant from the manifest, each individually deletable.
  const variants = (manifest[cat] && manifest[cat][key]) || [];
  if (variants.length === 0) {
    currentAssets.appendChild(makeThumb('On click', null, fallbackNode(item, cat), null));
  } else {
    variants.forEach((fname, i) => {
      currentAssets.appendChild(makeThumb(
        variants.length > 1 ? `On click ${i + 1}/${variants.length}` : 'On click',
        `/toddler-game/assets/${cat}/${fname}${bust}`,
        fallbackNode(item, cat),
        () => deleteVariant(fname),
      ));
    });
  }
}

async function deleteVariant(fname) {
  const category = genCategory.value;
  const key = genItemKey.value;
  const ok = await confirmDialog(
    `Delete the picture "${fname}" (${category}/${key})? The game will use the remaining pictures, or the default if none are left. This cannot be undone.`,
    'Delete'
  );
  if (!ok) return;
  try {
    const res = await fetch('http://localhost:3042/delete-variant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, key, file: fname })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Delete failed');
    showToast(`Deleted ${fname}`, 'success');
    renderCurrentAssets();
  } catch (err) {
    console.error(err);
    showToast('Delete: ' + err.message, 'error');
  }
}

async function revertSlot(slot, opts = {}) {
  const category = genCategory.value;
  const key = genItemKey.value;
  if (!key) return;
  const what = slot === 'opened' ? 'the on-click image' : 'the button image';
  const ok = await confirmDialog(
    `Reset ${what} for "${key}" (${category}) to the default? This deletes the saved file and cannot be undone.`,
    'Reset'
  );
  if (!ok) return;
  try {
    const res = await fetch('http://localhost:3042/revert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, key, slot, preserveOpened: !!opts.preserveOpened })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Reset failed');
    showToast(`Reset ${what} for ${category}/${key}. Reload the game to see it.`, 'success');
    renderCurrentAssets();
  } catch (err) {
    console.error(err);
    showToast('Reset: ' + err.message, 'error');
  }
}

genCategory.addEventListener('change', renderCurrentAssets); // after updateGenItemKeys repopulates
genItemKey.addEventListener('change', renderCurrentAssets);
renderCurrentAssets(); // initial

