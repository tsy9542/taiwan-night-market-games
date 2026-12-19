/* 今晚逛夜市 — 合成音效 */
"use strict";

/* ================= 音效 ================= */
var AC=null;
function tone(freq,dur,type,vol){
  if(state.muted) return;
  try{
    if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==="suspended") AC.resume();
    var o=AC.createOscillator(), g=AC.createGain();
    o.type=type||"sine"; o.frequency.value=freq;
    g.gain.setValueAtTime(vol||0.12,AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+(dur||0.12));
    o.connect(g); g.connect(AC.destination);
    o.start(); o.stop(AC.currentTime+(dur||0.12));
  }catch(e){}
}
function sfx(name){
  if(name==="good"){tone(880,.12,"sine",.14);setTimeout(function(){tone(1320,.16,"sine",.12);},70);}
  else if(name==="bad"){tone(180,.22,"sawtooth",.07);}
  else if(name==="pop"){tone(520,.07,"square",.08);setTimeout(function(){tone(980,.09,"sine",.1);},40);}
  else if(name==="click"){tone(660,.06,"sine",.08);}
  else if(name==="stamp"){tone(140,.18,"sine",.2);setTimeout(function(){tone(1046,.25,"sine",.12);},110);}
}

/* 兩腳輕落石板的短促沙沙聲，只在玩家主動行走時播放。 */
var footNoise;
function footfall(second){
  if(state.muted||quietStreet()||document.hidden)return;
  try{
    if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==="suspended")AC.resume();
    if(!footNoise){
      footNoise=AC.createBuffer(1,Math.floor(AC.sampleRate*.125),AC.sampleRate);
      var data=footNoise.getChannelData(0);
      for(var i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    var src=AC.createBufferSource(),filter=AC.createBiquadFilter(),gain=AC.createGain();
    src.buffer=footNoise;filter.type="lowpass";filter.frequency.value=second?560:480;
    var t=AC.currentTime;
    gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.14,t+.012);
    gain.gain.exponentialRampToValueAtTime(.001,t+.12);
    src.connect(filter);filter.connect(gain);gain.connect(AC.destination);src.start();
  }catch(e){}
}
