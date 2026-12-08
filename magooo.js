// ================= Estado Global =================
let selectedVideo  = null;
let selectedImage  = null;
let modoMidia      = null; // 'video' | 'foto'
let videoPrePronto = false;
let midiaPronta    = false;
let videoAtivo     = false;
let animationId    = null;
let urlObserver    = null;
let timerInterval  = null;
const ruidoAleatorio = 13 + Math.floor(Math.random() * 7); // 13..19 a cada abertura

// ================= Botão Carregar Vídeo =================
const btnVideo = document.createElement('button');
btnVideo.innerText = '🎬 Carregar Vídeo';
Object.assign(btnVideo.style, {
  position: 'fixed', top: '10px', right: '10px',
  zIndex: 100000, padding: '8px 12px', cursor: 'pointer',
  background: '#222', color: '#fff', border: 'none',
  borderRadius: '5px', fontSize: '13px'
});
document.body.appendChild(btnVideo);

// ================= Botão Carregar Foto =================
const btnFoto = document.createElement('button');
btnFoto.innerText = '🖼️ Carregar Foto';
Object.assign(btnFoto.style, {
  position: 'fixed', top: '50px', right: '10px',
  zIndex: 100000, padding: '8px 12px', cursor: 'pointer',
  background: '#222', color: '#fff', border: 'none',
  borderRadius: '5px', fontSize: '13px'
});
document.body.appendChild(btnFoto);

// ================= Display de Tempo/Status =================
const displayTempo = document.createElement('div');
Object.assign(displayTempo.style, {
  position: 'fixed', top: '90px', right: '10px',
  zIndex: 100000, padding: '6px 10px',
  background: 'rgba(0,0,0,0.75)', color: '#00ff00',
  borderRadius: '5px', fontSize: '13px',
  fontFamily: 'monospace', display: 'block'
});
displayTempo.innerText = `Ruido: ${noiseIntensity}`;
document.body.appendChild(displayTempo);

function criarControle(label, min, max, step, valorInicial, onChange) {
  const wrap = document.createElement('div');
  Object.assign(wrap.style, {
    position: 'fixed', right: '10px', zIndex: 100000,
    padding: '6px 8px', background: 'rgba(0,0,0,0.75)', color: '#fff',
    borderRadius: '5px', fontSize: '12px', fontFamily: 'monospace',
    display: 'flex', alignItems: 'center', gap: '6px'
  });
  const menos = document.createElement('button');
  menos.innerText = '-';
  const mais = document.createElement('button');
  mais.innerText = '+';
  [menos, mais].forEach(b => Object.assign(b.style, {
    cursor: 'pointer', border: 'none', borderRadius: '4px', padding: '2px 8px',
    background: '#333', color: '#fff', fontSize: '12px'
  }));
  const txt = document.createElement('span');
  let val = valorInicial;
  function render() { txt.innerText = `${label}: ${Number.isInteger(val) ? val : val.toFixed(2)}`; }
  function set(v) {
    val = Math.min(max, Math.max(min, Math.round(v * 100) / 100));
    render();
    onChange(val);
  }
  menos.onclick = () => set(val - step);
  mais.onclick = () => set(val + step);
  render();
  wrap.appendChild(menos);
  wrap.appendChild(txt);
  wrap.appendChild(mais);
  return { wrap, set, get: () => val };
}

const ctrlRuido = criarControle('Ruido', 0, 40, 1, noiseIntensity, v => {
  noiseIntensity = v;
  iniciarDisplay();
});
ctrlRuido.wrap.style.top = '130px';
document.body.appendChild(ctrlRuido.wrap);

const ctrlZoom = criarControle('Zoom', 1, 2, 0.05, zoomLevel, v => {
  zoomLevel = v;
});
ctrlZoom.wrap.style.top = '170px';
document.body.appendChild(ctrlZoom.wrap);

// ================= Formatar Tempo =================
function formatarTempo(segundos) {
  const m = Math.floor(segundos / 60).toString().padStart(2, '0');
  const s = Math.floor(segundos % 60).toString().padStart(2, '0');
  const ms = Math.floor((segundos % 1) * 100).toString().padStart(2, '0');
  return `${m}:${s}.${ms}`;
}

// ================= Iniciar Display de Tempo =================
function iniciarDisplay() {
  if (timerInterval) clearInterval(timerInterval);
  displayTempo.style.display = 'block';
  if (modoMidia === 'foto') {
    displayTempo.innerText = `Ruido: ${ruidoAleatorio}`;
    return;
  }
  timerInterval = setInterval(() => {
    if (!selectedVideo || modoMidia !== 'video') return;
    const atual = selectedVideo.currentTime;
    const total = selectedVideo.duration || 0;
    displayTempo.innerText = `Tempo: ${formatarTempo(atual)} / ${formatarTempo(total)} | Ruido: ${noiseIntensity}`;
  }, 50);
}

// ================= Carregar e Pré-rodar Vídeo =================
btnVideo.addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'video/*';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.src = url;
    vid.loop = true;
    vid.muted = true;
    vid.playsInline = true;

    vid.oncanplay = async () => {
      await vid.play();
      await new Promise(resolve => {
        let frames = 0;
        function waitFrames() {
          frames++;
          if (frames >= 3) resolve();
          else requestAnimationFrame(waitFrames);
        }
        requestAnimationFrame(waitFrames);
      });
      selectedVideo  = vid;
      selectedImage  = null;
      modoMidia      = 'video';
      videoPrePronto = true;
      midiaPronta    = true;
      btnVideo.innerText = '✅ Vídeo pronto';
      btnFoto.innerText = '🖼️ Carregar Foto';
      iniciarDisplay();
      console.log('MAGO: vídeo pronto —', vid.videoWidth, 'x', vid.videoHeight, '— duração:', vid.duration.toFixed(2), 's');
    };
  };
  input.click();
});

// ================= Carregar Foto =================
btnFoto.addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      selectedImage  = img;
      selectedVideo  = null;
      modoMidia      = 'foto';
      videoPrePronto = false;
      midiaPronta    = true;
      btnFoto.innerText = '✅ Foto pronta';
      btnVideo.innerText = '🎬 Carregar Vídeo';
      iniciarDisplay();
      console.log('MAGO: foto pronta —', img.width, 'x', img.height);
    };
    img.onerror = () => alert('Erro ao carregar a foto.');
    img.src = url;
  };
  input.click();
});

// ================= Injetar Mídia no Stream =================
function injetarMidia(videoElement) {
  if (!midiaPronta || videoAtivo) return;
  if (modoMidia === 'video' && (!selectedVideo || !videoPrePronto)) return;
  if (modoMidia === 'foto' && !selectedImage) return;
  videoAtivo = true;

  const canvas = document.createElement('canvas');
  canvas.width  = videoElement.videoWidth  || 1280;
  canvas.height = videoElement.videoHeight || 720;
  const ctx = canvas.getContext('2d');

  const streamOriginal = videoElement.srcObject;

  function drawLoop() {
    if (!videoAtivo) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const fonte = (modoMidia === 'foto') ? selectedImage : selectedVideo;
    const fonteW = (modoMidia === 'foto') ? selectedImage.width : selectedVideo.videoWidth;
    const fonteH = (modoMidia === 'foto') ? selectedImage.height : selectedVideo.videoHeight;

    const scale = Math.max(canvas.width / fonteW, canvas.height / fonteH) * zoomLevel;
    const w = fonteW * scale;
    const h = fonteH * scale;
    const x = (canvas.width  - w) / 2;
    const y = (canvas.height - h) / 2;
    ctx.drawImage(fonte, x, y, w, h);

    if (noiseIntensity > 0) {
      const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const n = (Math.random() - 0.5) * noiseIntensity;
        p[i] += n; p[i + 1] += n; p[i + 2] += n;
      }
      ctx.putImageData(d, 0, 0);
    }

    animationId = requestAnimationFrame(drawLoop);
  }

  const canvasStream = canvas.captureStream(30);
  videoElement.srcObject = canvasStream;
  videoElement.play();

  drawLoop();

  console.log('MAGO: mídia injetada (' + modoMidia + ') — aguardando mudança de URL');

  const urlAtual = location.href;
  urlObserver = setInterval(() => {
    if (location.href !== urlAtual) {
      clearInterval(urlObserver);
      cancelAnimationFrame(animationId);
      videoAtivo = false;
      console.log('MAGO: URL mudou — captura concluída');
    }
  }, 100);

  setTimeout(() => {
    if (videoAtivo) {
      clearInterval(urlObserver);
      cancelAnimationFrame(animationId);
      videoElement.srcObject = streamOriginal;
      videoElement.play().catch(() => {});
      videoAtivo = false;
      console.log('MAGO: timeout — câmera restaurada');
    }
  }, 15000);
}

// ================= Interceptar Botão de Captura =================
function interceptarBotaoCaptura() {
  function handler(e) {
    if (!midiaPronta || videoAtivo) return;

    e.stopImmediatePropagation();
    e.preventDefault();

    const btn = e.currentTarget;
    const videoElement =
      document.querySelector('.vvjbgdq video#main-video') ||
      document.querySelector('video[autoplay]')           ||
      document.querySelector('video');

    if (!videoElement) return;

    injetarMidia(videoElement);

    btn.removeEventListener('click', handler, true);
    setTimeout(() => {
      btn.click();
      setTimeout(() => {
        btn.addEventListener('click', handler, true);
      }, 200);
    }, 150);
  }

  function tryAttach() {
    const btn = document.querySelector('[data-testid="take-photo"]');
    if (btn && !btn.dataset.magoIntercepted) {
      btn.dataset.magoIntercepted = 'true';
      btn.addEventListener('click', handler, true);
      console.log('MAGO: botão interceptado');
    }
  }

  tryAttach();
  const observer = new MutationObserver(() => tryAttach());
  observer.observe(document.body, { childList: true, subtree: true });
}

interceptarBotaoCaptura();
