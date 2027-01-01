// =========================================================
// 3. 8-bit Web Audio 音效合成（离线）
// =========================================================
let audioCtx = null;
function playTone(freqs, dur = 0.06, type = "square", gainVal = 0.04) {
  if (!state.sound) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    freqs.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + i * dur);
      gain.gain.setValueAtTime(gainVal, now + i * dur);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (i + 1) * dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * dur);
      osc.stop(now + (i + 1) * dur + 0.01);
    });
  } catch (_) {}
}

function playActionSfx(id) {
  if (id === "done") playTone([523, 659, 784, 1046], 0.065, "triangle", 0.06);
  else if (id === "error") playTone([300, 220, 160], 0.09, "sawtooth", 0.045);
  else if (id === "pet") playTone([660, 880, 990], 0.055, "sine", 0.06);
  else if (id === "create_file" || id === "git_commit") playTone([440, 587, 880], 0.06, "triangle", 0.05);
  else if (id === "delete_file") playTone([392, 293], 0.06, "square", 0.035);
  else playTone([480, 600], 0.045, "square", 0.03);
}
