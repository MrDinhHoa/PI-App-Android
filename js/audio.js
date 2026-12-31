// Audio & Speech Synthesis Module for Kids App
class KidsAudio {
  constructor() {
    this.ctx = null;
    this.seqToken = 0;
    this.currentClip = null;
    this._cancelClip = null;
    this.clips = new Set();
    this.voiceMap = new Map();
    this.cachedVoices = [];
    this.initAudioContext();
    this.initVoices();
    this.loadClipIndex();
  }

  initAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      this.ctx = new AudioContext();
    }
  }

  ensureContext() {
    if (!this.ctx) this.initAudioContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  initVoices() {
    if (!('speechSynthesis' in window)) return;
    const refresh = () => {
      try {
        this.cachedVoices = window.speechSynthesis.getVoices() || [];
      } catch (_) {
        this.cachedVoices = [];
      }
    };
    refresh();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', refresh);
    } else {
      window.speechSynthesis.onvoiceschanged = refresh;
    }
  }

  normalizeText(text) {
    return String(text || '')
      .trim()
      .toLowerCase()
      .normalize('NFC')
      .replace(/[!?.,…:;]+$/g, '')
      .replace(/\s+/g, ' ');
  }

  // Cute Pop sound (for button clicks, cards)
  playPop() {
    this.ensureContext();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const now = this.ctx.currentTime;
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Balloon Pop Sound
  playBalloonPop() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(80, now + 0.15);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.15);
  }

  // Success Fanfare / Chime (C - E - G - High C)
  playCelebration() {
    this.ensureContext();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.35);
      }, index * 90);
    });
  }

  // Boing sound
  playBoing() {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.3);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  getViVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = (this.cachedVoices && this.cachedVoices.length)
      ? this.cachedVoices
      : (window.speechSynthesis.getVoices() || []);

    const viVoices = voices.filter(v => /^vi([-_]|$)/i.test(v.lang || ''));
    if (!viVoices.length) return null;

    const scoreVoice = (v) => {
      const name = (v.name || '').toLowerCase();
      let score = 0;
      if (/hoaimy|linh|mai|google tiếng việt|female|gft|vic/.test(name)) score += 10;
      if (/namminh|\bmale\b/.test(name)) score -= 5;
      if (v.localService) score += 20;
      return score;
    };

    return [...viVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
  }

  // Stop any speech or recorded clip that is playing
  stopSpeech() {
    this._cancelSpeech?.();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (this._cancelClip) {
      const cancel = this._cancelClip;
      this._cancelClip = null;
      cancel();
    } else if (this.currentClip) {
      this.currentClip.pause();
      this.currentClip = null;
    }
  }

  // Stop everything and interrupt any running sequence
  stopAll() {
    this.seqToken = (this.seqToken || 0) + 1;
    this.stopSpeech();
  }

  // ==================== RECORDED VOICE & PHONEME CLIPS ====================
  loadClipIndex() {
    if (!window.fetch) {
      this._indexReady = Promise.resolve();
      return;
    }
    const p1 = fetch('audio/phonemes/index.json')
      .then(r => (r.ok ? r.json() : []))
      .then(list => {
        if (Array.isArray(list)) list.forEach(k => this.clips.add(k));
      })
      .catch(() => {});

    const p2 = fetch('audio/voice/index.json')
      .then(r => (r.ok ? r.json() : {}))
      .then(map => {
        if (map && typeof map === 'object' && !Array.isArray(map)) {
          Object.entries(map).forEach(([text, key]) => {
            const norm = this.normalizeText(text);
            if (norm && key) this.voiceMap.set(norm, key);
          });
        }
      })
      .catch(() => {});

    this._indexReady = Promise.all([p1, p2]);
  }

  resolveClipUrl(part) {
    const p = typeof part === 'string' ? { text: part } : (part || {});
    if (p.clip && this.clips && this.clips.has(p.clip)) {
      return `audio/phonemes/${p.clip}.mp3`;
    }
    if (p.text && this.voiceMap && this.voiceMap.size) {
      const key = this.voiceMap.get(this.normalizeText(p.text));
      if (key) return `audio/voice/${key}.mp3`;
    }
    return null;
  }

  playUrl(url) {
    return new Promise(resolve => {
      if (this._cancelClip) {
        const prev = this._cancelClip;
        this._cancelClip = null;
        prev(true);
      }
      const clip = new Audio(url);
      this.currentClip = clip;
      let done = false;
      const finish = (ok = true) => {
        if (done) return;
        done = true;
        if (this.currentClip === clip) this.currentClip = null;
        if (this._cancelClip === finish) this._cancelClip = null;
        try {
          clip.pause();
        } catch (_) {}
        resolve(ok);
      };
      this._cancelClip = finish;
      clip.onended = () => finish(true);
      clip.onerror = () => finish(false);
      clip.play().catch(() => finish(false));
    });
  }

  playClip(key) {
    return this.playUrl(`audio/phonemes/${key}.mp3`);
  }

  // Lời dẫn luôn dùng một giọng cho toàn câu. Giữ riêng bài phát âm có nhịp từng tiếng.
  speak(text) {
    return this.speakSequence([text]);
  }

  sentence(parts) {
    let text='';
    const starts=[];
    parts.forEach((part,i)=>{
      const prev=parts[i-1]?.text||'';
      if(i)text+=/\d$/.test(prev)&&/^\d/.test(part.text)?', ':' ';
      starts.push(text.length);
      text+=part.text;
    });
    return {text,starts};
  }

  narrate(parts,voice,rate,onStep) {
    const {text,starts}=this.sentence(parts);
    return new Promise(resolve=>{
      const synth=window.speechSynthesis;
      const u=new SpeechSynthesisUtterance(text);
      u.lang='vi-VN';
      if(voice)u.voice=voice;
      u.pitch=1;
      u.rate=rate;
      let done=false,started=false,step=-1;
      const timers=[];
      const finish=status=>{
        if(done)return;
        done=true;
        timers.forEach(clearTimeout);
        if(this._cancelSpeech===cancel)this._cancelSpeech=null;
        resolve(status);
      };
      const cancel=()=>finish('cancel');
      this._cancelSpeech=cancel;
      const highlight=i=>{
        if(!done&&i>step){step=i;onStep?.(i)}
      };
      u.onstart=()=>{
        started=true;
        highlight(0);
        // Android không phải lúc nào cũng phát sự kiện boundary.
        if(onStep)starts.slice(1).forEach((offset,i)=>{
          timers.push(setTimeout(()=>highlight(i+1),offset*60/rate));
        });
      };
      u.onboundary=e=>{
        if(!onStep)return;
        timers.splice(1).forEach(clearTimeout);
        for(let i=starts.length-1;i>=0;i--)if(e.charIndex>=starts[i]){highlight(i);break}
      };
      u.onend=()=>finish('ok');
      u.onerror=()=>finish(started?'interrupted':'failed');
      timers.push(setTimeout(()=>{
        finish(started?'interrupted':'failed');
        synth.cancel();
      },Math.max(5000,2000+text.length*240)));
      try{synth.speak(u)}catch(_){finish('failed')}
    });
  }

  async loadRecording(url){
    this.decoded ||= new Map();
    if(this.decoded.has(url))return this.decoded.get(url);
    const pending=(async()=>{
      const response=await fetch(url);
      if(!response.ok)throw new Error('Missing clip');
      const buf=await this.ctx.decodeAudioData(await response.arrayBuffer());
      const samples=buf.getChannelData(0);
      let sum=0,count=0,peak=0,first=-1,last=0;
      for(let i=0;i<samples.length;i++){
        const v=Math.abs(samples[i]);
        if(v>.009){
          if(first<0)first=i;
          last=i;
          peak=Math.max(peak,v);
          sum+=v*v;count++;
        }
      }
      if(!count)throw new Error('Empty clip');
      const gain=Math.min(2,.93/peak,.16/Math.sqrt(sum/count));
      return {buf,gain,start:Math.max(0,first/buf.sampleRate-.035),
        end:Math.min(buf.duration,last/buf.sampleRate+.055)};
    })();
    this.decoded.set(url,pending);
    if(this.decoded.size>60)this.decoded.delete(this.decoded.keys().next().value);
    try{return await pending}catch(e){this.decoded.delete(url);throw e}
  }

  // Chuẩn bị toàn bộ trước khi phát để tránh đổi giọng nếu tệp ở giữa bị thiếu.
  async recordings(parts,gap,onStep,token){
    const whole=!onStep&&!parts.some(p=>p.clip)&&this.resolveClipUrl(this.sentence(parts).text);
    const urls=whole?[whole]:parts.map(p=>this.resolveClipUrl(p));
    if(urls.some(u=>!u))return 'failed';
    if(!this.ctx||this.ctx.state!=='running'){
      if(urls.length===1){
        onStep?.(0);
        return await this.playUrl(urls[0])?'ok':'failed';
      }
      return 'failed';
    }
    let clips;
    try{clips=await Promise.all(urls.map(u=>this.loadRecording(u)))}
    catch(_){return 'failed'}
    if(token!==this.seqToken)return 'cancel';
    const ctx=this.ctx;
    const frames=clips.map(({buf,start,end})=>[Math.floor(start*buf.sampleRate),Math.ceil(end*buf.sampleRate)]);
    const offsets=[];
    let length=0;
    clips.forEach((clip,i)=>{
      if(i){
        const pause=onStep||parts.some(p=>p.clip)?gap:/[.!?…]$/.test(parts[i-1].text)?240:Math.min(65,gap);
        length+=Math.round(ctx.sampleRate*pause/1000);
      }
      offsets.push(length);
      length+=frames[i][1]-frames[i][0];
    });
    const buffer=ctx.createBuffer(1,length,ctx.sampleRate);
    const output=buffer.getChannelData(0);
    clips.forEach(({buf,gain},i)=>{
      const [a,b]=frames[i],source=buf.getChannelData(0);
      for(let j=a;j<b;j++)output[offsets[i]+j-a]=source[j]*gain*Math.min(1,(j-a)/64,(b-j)/64);
    });
    return new Promise(resolve=>{
      const src=ctx.createBufferSource();
      src.buffer=buffer;src.connect(ctx.destination);
      const timers=[];
      const finish=status=>{
        timers.forEach(clearTimeout);
        src.onended=null;src.disconnect();
        if(this._cancelClip===cancel)this._cancelClip=null;
        resolve(status);
      };
      const cancel=()=>{src.stop();finish('cancel')};
      this._cancelClip=cancel;
      src.onended=()=>finish('ok');
      src.start();
      if(onStep)offsets.forEach((n,i)=>timers.push(setTimeout(()=>onStep(i),n*1000/ctx.sampleRate)));
    });
  }

  async speakSequence(input,{gap=450,rate=.88,onStep,recordedWords,spelling=false,vietnameseOnly=false,preferRecorded=false}={}){
    const token=++this.seqToken;
    this.stopSpeech();
    const parts=input.map((p,index)=>({
      text:String(p?.text??(typeof p==='object'?'':p)).trim(),clip:p?.clip,index
    })).filter(p=>p.text||p.clip);
    if(!parts.length)return true;
    if(this.ctx?.state==='suspended')this.ctx.resume().catch(()=>{});
    const step=onStep?(i=>onStep(parts[i].index)):null;
    const phonics=spelling||parts.some(p=>p.clip)&&(onStep||!parts.some(p=>p.text.includes(' ')));
    const synth='speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined';
    if(this._indexReady)await this._indexReady;
    if(token!==this.seqToken)return false;
    if(synth&&!this.teacher)this.teacher=this.getViVoice();
    const native=this.teacher&&!phonics&&!preferRecorded;
    let result='failed';
    if(native){
      result=await this.narrate(parts,this.teacher,rate,step);
    }
    if(result==='failed'&&token===this.seqToken){
      // Some prompts have a shorter spoken form in the offline voice library.
      const clips=recordedWords&&!step?recordedWords.map(text=>({text})):parts;
      result=await this.recordings(clips,gap,step,token);
      if(result==='failed'&&synth&&!native&&token===this.seqToken){
        // Keep a Vietnamese reading voice and distinct beats when a sample is absent.
        if(spelling||vietnameseOnly){
          if(this.teacher){
            const units=spelling?parts.map(p=>({...p,text:p.text+'.'})):parts;
            result=await this.narrate(units,this.teacher,rate,step);
          }
        }else result=await this.narrate(parts,this.teacher,rate,step);
      }
    }
    if(token!==this.seqToken||result==='cancel')return false;
    onStep?.(-1);
    // Không giữ bài ở trạng thái chờ khi thiết bị không có đầu ra âm thanh.
    return true;
  }
}

window.kidsAudio = new KidsAudio();
