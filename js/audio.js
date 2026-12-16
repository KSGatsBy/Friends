// ============================================================================
// PROCEDURAL AUDIO, LO-FI JAZZ BGM, SITCOM STUDIO LAUGH TRACK & VOICE TTS
// ============================================================================

const SoundEngine = (() => {
  let ctx = null;
  let isMuted = false;
  let unlocked = false;
  let ambientTimer = null;
  let chordStep = 0;
  let voices = [];
  let laughTrackEnabled = true; // Cozy 90s sitcom studio audience chuckle on punchlines

  // Load Web Speech API voices
  function refreshVoices() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      voices = window.speechSynthesis.getVoices() || [];
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }

  let masterGain = null;
  let streamDest = null;

  function ensureContext() {
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    if (ctx && !masterGain) {
      try {
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(1.0, ctx.currentTime);
        masterGain.connect(ctx.destination);
        if (ctx.createMediaStreamDestination) {
          streamDest = ctx.createMediaStreamDestination();
          masterGain.connect(streamDest);
        }
      } catch (e) {
        console.warn('Audio setup error:', e);
      }
    }
    return ctx;
  }

  function getAudioDest() {
    const audio = ensureContext();
    return masterGain || (audio ? audio.destination : null);
  }

  // Pluck a warm acoustic guitar / electric piano note
  function playNote(freq, startTime, duration = 1.4, vol = 0.032, type = 'triangle') {
    const audio = ensureContext();
    if (!audio || isMuted) return;
    const osc = audio.createOscillator();
    const sub = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const subGain = audio.createGain();
    subGain.gain.setValueAtTime(vol * 0.25, startTime);
    subGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.6);

    osc.connect(filter);
    sub.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(getAudioDest() || audio.destination);

    osc.start(startTime);
    sub.start(startTime);
    osc.stop(startTime + duration + 0.05);
    sub.stop(startTime + duration + 0.05);
  }

  // Synthesize warm 90s Sitcom Studio Audience Chuckle & Light Applause (Routed to video recording too!)
  function playAudienceLaugh(intensity = 1.0) {
    if (isMuted || !laughTrackEnabled) return;
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const dest = getAudioDest() || audio.destination;

    // 1. Multi-layered warm studio crowd chuckle ("ha-ha-ha" formant-filtered bursts)
    const dur = 1.65;
    const bufSize = Math.floor(audio.sampleRate * dur);
    const noiseBuf = audio.createBuffer(1, bufSize, audio.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const tSec = i / audio.sampleRate;
      // Superimpose 5 staggered audience rhythms (4.2Hz - 6.8Hz syllable bursts)
      const syll =
        0.30 * Math.max(0, Math.sin(tSec * Math.PI * 2 * 4.6)) +
        0.25 * Math.max(0, Math.sin(tSec * Math.PI * 2 * 5.4 + 0.8)) +
        0.25 * Math.max(0, Math.sin(tSec * Math.PI * 2 * 6.2 + 1.9)) +
        0.20 * Math.max(0, Math.sin(tSec * Math.PI * 2 * 3.9 + 2.7));
      // Natural swell in 0.18s and warm room tail decay
      const env = Math.min(1, tSec / 0.18) * Math.exp(-tSec * 1.65);
      ch[i] = (Math.random() * 2 - 1) * syll * env;
    }

    // Two vocal formant bands (warm chest 580Hz + bright smile 1320Hz)
    [
      { freq: 580, q: 2.2, gainVal: 0.068 * intensity },
      { freq: 1320, q: 2.8, gainVal: 0.042 * intensity }
    ].forEach(band => {
      const src = audio.createBufferSource();
      src.buffer = noiseBuf;
      const bp = audio.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(band.freq, now);
      bp.Q.setValueAtTime(band.q, now);

      const g = audio.createGain();
      g.gain.setValueAtTime(band.gainVal, now);

      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(now);
    });

    // 2. Subtle pitched vocal chuckle undertones so it feels human & cozy rather than white noise
    [235, 290, 345].forEach((baseF, idx) => {
      for (let step = 0; step < 4; step++) {
        const st = now + 0.06 + idx * 0.04 + step * 0.17;
        const vol = (0.012 - step * 0.0022) * intensity;
        if (vol > 0.001) {
          playNote(baseF * (1 - step * 0.03), st, 0.12, vol, 'triangle');
        }
      }
    });
  }

  // Cozy Lo-Fi Jazz Guitar Chords for Central Perk vs Monica's Apartment
  const CAFE_CHORDS = [
    [174.61, 220.00, 261.63, 329.63], // Fmaj7
    [164.81, 196.00, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.00, 261.63], // Dm7
    [130.81, 164.81, 196.00, 246.94]  // Cmaj7
  ];
  const MONICA_CHORDS = [
    [130.81, 164.81, 246.94, 293.66], // Cmaj9
    [110.00, 164.81, 196.00, 246.94], // Am7
    [174.61, 220.00, 261.63, 329.63], // Fmaj7
    [196.00, 246.94, 293.66, 329.63]  // G6
  ];

  function startAmbientLoop() {
    if (ambientTimer) clearInterval(ambientTimer);
    ambientTimer = setInterval(() => {
      if (isMuted || !unlocked) return;
      const audio = ensureContext();
      if (!audio) return;
      const now = audio.currentTime;
      const chords = currentLocation === 'monica' ? MONICA_CHORDS : CAFE_CHORDS;
      const chord = chords[chordStep % chords.length];
      chordStep++;

      // Gently arpeggiate the warm acoustic chord
      chord.forEach((f, idx) => {
        playNote(f, now + idx * 0.14, 2.3, 0.018, 'triangle');
      });
      // Soft melody grace note on top
      if (chordStep % 2 === 1) {
        playNote(chord[3] * 2, now + 0.85, 1.4, 0.011, 'sine');
      }
      // Subtle cafe porcelain cup clink or steam whisper every 4 bars in Central Perk
      if (currentLocation === 'cafe' && chordStep % 4 === 0) {
        playNote(2480, now + 1.4, 0.12, 0.007, 'sine');
        playNote(3120, now + 1.46, 0.16, 0.005, 'sine');
      }
    }, 3200);
  }

  // Play Phoebe's iconic "Smelly Cat" acoustic guitar strumming (E - A - D - A)
  function playSmellyCatSong() {
    if (isMuted) return;
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const progression = [
      [164.81, 246.94, 329.63, 415.30], // E major
      [220.00, 277.18, 329.63, 440.00], // A major
      [146.83, 220.00, 293.66, 369.99], // D major
      [220.00, 277.18, 329.63, 440.00]  // A major
    ];
    progression.forEach((chord, cIdx) => {
      const baseT = now + cIdx * 0.65;
      chord.forEach((freq, sIdx) => {
        playNote(freq, baseT + sIdx * 0.035, 0.95, 0.038, 'triangle');
      });
    });
  }

  // Rich 3D Prop & UI Micro Sound Effects
  function playSFX(type) {
    if (isMuted) return;
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;

    if (type === 'duck') {
      // Chandler's Yellow Rubber Duckie double squeak!
      [0, 0.24].forEach(offset => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'sawtooth';
        const filter = audio.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now + offset);
        filter.Q.setValueAtTime(4.5, now + offset);

        osc.frequency.setValueAtTime(780, now + offset);
        osc.frequency.exponentialRampToValueAtTime(1480, now + offset + 0.07);
        osc.frequency.exponentialRampToValueAtTime(690, now + offset + 0.18);

        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.085, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.19);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(getAudioDest() || audio.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
    } else if (type === 'espresso') {
      // Pressurized espresso steam hiss + porcelain cup clink
      const bufSize = audio.sampleRate * 0.65;
      const buf = audio.createBuffer(1, bufSize, audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const noise = audio.createBufferSource();
      noise.buffer = buf;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2800, now);
      filter.Q.setValueAtTime(1.8, now);

      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(getAudioDest() || audio.destination);
      noise.start(now);
      playNote(2650, now + 0.12, 0.14, 0.03, 'sine');
      playNote(3380, now + 0.18, 0.18, 0.025, 'sine');
    } else if (type === 'shutter') {
      // Polaroid mechanical camera click + film eject whirr
      playNote(1800, now, 0.04, 0.09, 'square');
      playNote(920, now + 0.045, 0.05, 0.08, 'triangle');
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now + 0.1);
      osc.frequency.linearRampToValueAtTime(390, now + 0.38);
      gain.gain.setValueAtTime(0.025, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain);
      gain.connect(getAudioDest() || audio.destination);
      osc.start(now + 0.1);
      osc.stop(now + 0.42);
    } else if (type === 'door') {
      // Wooden door latch & warm harmonic chime
      playNote(196, now, 0.18, 0.06, 'triangle');
      playNote(293.66, now + 0.07, 0.25, 0.05, 'triangle');
      playNote(392.00, now + 0.14, 0.45, 0.045, 'sine');
    } else if (type === 'recliner') {
      // Barcalounger mechanical lever clunk + plush leather cushion sigh
      playNote(140, now, 0.12, 0.07, 'triangle');
      playNote(210, now + 0.08, 0.22, 0.05, 'sine');
      playAudienceLaugh(0.85);
    } else if (type === 'guitar') {
      playSmellyCatSong();
    } else if (type === 'sitcom_laugh') {
      // Iconic Friends upbeat transition riff + cozy studio audience chuckle!
      const riff = [329.63, 369.99, 440.00, 493.88, 659.25];
      riff.forEach((f, i) => {
        playNote(f, now + i * 0.065, 0.55, 0.032, 'triangle');
      });
      playAudienceLaugh(0.95);
    } else if (type === 'audience_laugh') {
      playAudienceLaugh(0.82);
    } else if (type === 'pop') {
      playNote(520, now, 0.08, 0.035, 'sine');
      playNote(780, now + 0.025, 0.09, 0.025, 'sine');
    } else if (type === 'foosball') {
      [120, 240, 180, 310, 480, 220].forEach((freq, i) => {
        playNote(freq, now + i * 0.045, 0.04, 0.04, 'triangle');
      });
      playNote(820, now + 0.30, 0.08, 0.05, 'sine');
      playNote(1100, now + 0.36, 0.12, 0.04, 'sine');
    } else if (type === 'cheesecake') {
      playNote(1318.51, now, 0.22, 0.04, 'sine');
      playNote(1661.22, now + 0.08, 0.35, 0.035, 'sine');
      playNote(2093.00, now + 0.16, 0.45, 0.03, 'sine');
    } else if (type === 'bark') {
      [320, 280, 240].forEach((f, i) => playNote(f, now + i * 0.04, 0.08, 0.06, 'sawtooth'));
      [340, 300, 250].forEach((f, i) => playNote(f, now + 0.18 + i * 0.04, 0.08, 0.06, 'sawtooth'));
    } else if (type === 'canoe') {
      [180, 220, 160, 280].forEach((f, i) => playNote(f, now + i * 0.08, 0.18, 0.035, 'sine'));
    } else if (type === 'cab_horn') {
      [0, 0.14].forEach(offset => {
        playNote(440, now + offset, 0.09, 0.07, 'sawtooth');
        playNote(350, now + offset, 0.09, 0.07, 'sawtooth');
      });
    } else if (type === 'pigeon') {
      [0, 0.12].forEach((offset, idx) => {
        const f = idx === 0 ? 380 : 330;
        playNote(f, now + offset, 0.16, 0.045, 'sine');
      });
    }
  }

  // Character Voice Profiles for English TTS
  const CHAR_VOICE_PROFILES = {
    rachel:   { gender: 'female', pitch: 1.14, rate: 1.03 },
    monica:   { gender: 'female', pitch: 1.06, rate: 1.07 },
    phoebe:   { gender: 'female', pitch: 1.20, rate: 0.96 },
    ross:     { gender: 'male',   pitch: 0.90, rate: 0.98 },
    chandler: { gender: 'male',   pitch: 0.98, rate: 1.05 },
    joey:     { gender: 'male',   pitch: 0.84, rate: 0.94 },
    gunther:  { gender: 'male',   pitch: 0.80, rate: 0.90 }
  };

  function pickVoice(gender) {
    if (!voices || !voices.length) refreshVoices();
    const enVoices = voices.filter(v => /^en(-|_)/i.test(v.lang));
    if (!enVoices.length) return voices[0] || null;

    const femaleNames = /samantha|victoria|karen|moira|tessa|fiona|allison|ava|susan|zira|female|google us english/i;
    const maleNames = /alex|daniel|fred|aaron|arthur|oliver|tom|david|mark|guy|male/i;

    if (gender === 'female') {
      return enVoices.find(v => femaleNames.test(v.name)) || enVoices[0];
    } else {
      return enVoices.find(v => maleNames.test(v.name)) || enVoices[enVoices.length - 1] || enVoices[0];
    }
  }

  function speakLine(charKey, text, force = false) {
    if (isMuted || (!unlocked && !force)) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!text) return;

    try {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/["“”]/g, '').trim();
      const utter = new SpeechSynthesisUtterance(cleanText);
      const profile = CHAR_VOICE_PROFILES[(charKey || 'rachel').toLowerCase()] || { gender: 'female', pitch: 1.0, rate: 1.0 };
      const chosenVoice = pickVoice(profile.gender);
      if (chosenVoice) utter.voice = chosenVoice;
      utter.lang = chosenVoice?.lang || 'en-US';
      utter.pitch = profile.pitch;
      utter.rate = profile.rate;
      utter.volume = 0.88;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // Ignore TTS errors on restricted browsers
    }
  }

  function speakWord(word) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      const chosenVoice = pickVoice('female');
      if (chosenVoice) utter.voice = chosenVoice;
      utter.lang = 'en-US';
      utter.pitch = 1.05;
      utter.rate = 0.92;
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ensureContext();
    startAmbientLoop();
    playSFX('pop');
  }

  function toggleMute() {
    unlocked = true;
    isMuted = !isMuted;
    const iconEl = document.getElementById('sound-icon');
    const btnEl = document.getElementById('sound-toggle');
    if (iconEl) iconEl.textContent = isMuted ? '🔇' : '🔊';
    btnEl?.classList.toggle('muted-state', isMuted);
    if (isMuted) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      flash('🔇 已静音：环境音乐、角色配音与音效已关闭');
    } else {
      ensureContext();
      startAmbientLoop();
      playSFX('sitcom_laugh');
      if (typeof currentSceneQuote !== 'undefined' && currentSceneQuote) {
        speakLine(activeSpeakerKey || currentSceneQuote.character, currentSceneQuote.text, true);
      }
      flash('🔊 声音已开启：Lo-Fi 轻爵士 + 情景喜剧现场笑声 + 老友英文配音！');
    }
    return !isMuted;
  }

  function setLaughEnabled(flag) {
    laughTrackEnabled = !!flag;
    if (laughTrackEnabled && unlocked && !isMuted) {
      playAudienceLaugh(0.75);
    }
  }

  return {
    unlock,
    toggleMute,
    playSFX,
    playSmellyCatSong,
    playAudienceLaugh,
    setLaughEnabled,
    isLaughEnabled: () => laughTrackEnabled,
    speakLine,
    speakWord,
    getAudioStream: () => streamDest ? streamDest.stream : null,
    isMuted: () => isMuted
  };
})();
