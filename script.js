(() => {
  const sky = document.getElementById("sky");
  const rose = document.getElementById("rose");
  const sctx = sky.getContext("2d");
  const ctx = rose.getContext("2d");
  const button = document.getElementById("bloomButton");
  const buttonText = document.getElementById("buttonText");
  const translation = document.getElementById("translation");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const phrases = [
    ["I love you","English"],["Je t’aime","French"],["Te amo","Spanish"],
    ["Ich liebe dich","German"],["Ti amo","Italian"],["Eu te amo","Portuguese"],
    ["أحبك","Arabic"],["愛してる","Japanese"],["사랑해","Korean"],
    ["我爱你","Chinese"],["Я тебя люблю","Russian"],["Ik hou van jou","Dutch"],
    ["Jag älskar dig","Swedish"],["Jeg elsker deg","Norwegian"],
    ["Kocham cię","Polish"],["Σ’ αγαπώ","Greek"],["Seni seviyorum","Turkish"],
    ["אני אוהב אותך","Hebrew"],["ฉันรักคุณ","Thai"],["Mahal kita","Filipino"],
    ["હું તને પ્રેમ કરું છું","Gujarati"],["मैं तुमसे प्यार करता हूँ","Hindi"],
    ["আমি তোমাকে ভালোবাসি","Bengali"],["நான் உன்னை காதலிக்கிறேன்","Tamil"],
    ["ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ","Kannada"],["আমি তোমায় ভালোবাসি","Bengali"],
    ["T’estimo","Catalan"],["Aš tave myliu","Lithuanian"],["Volim te","Croatian"],
    ["Miluji tě","Czech"],["Szeretlek","Hungarian"],["Te iubesc","Romanian"],
    ["Jeg elsker dig","Danish"],["Ma armastan sind","Estonian"],
    ["Ik bin fan dy","Frisian"],["Mi amas vin","Esperanto"],
    ["Ke a go rata","Sesotho"],["Nakupenda","Swahili"],["Ngiyakuthanda","Zulu"],
    ["Ndagukunda","Kinyarwanda"],["Mo nífẹ̀ẹ́ rẹ","Yoruba"],
    ["A hụrụ m gị n’anya","Igbo"],["Mwen renmen ou","Haitian Creole"],
    ["Aloha wau iā ʻoe","Hawaiian"],["Ua here vau ia oe","Tahitian"],
    ["Aroha ahau ki a koe","Māori"],["Ik hou van jou","Afrikaans"],
    ["Te dua","Albanian"],["S'agapo","Greek"],["Obicham te","Bulgarian"],
    ["Miluji tě","Slovak"],["Ljubim te","Slovenian"],["Es tevi mīlu","Latvian"],
    ["Aš myliu tave","Lithuanian"],["Szeretlek","Hungarian"],
    ["Kuv hlub koj","Hmong"],["Anh yêu em","Vietnamese"],
    ["Saya cinta padamu","Indonesian"],["Aku cinta kamu","Malay"],
    ["Main tumse pyar karta hoon","Urdu"],["Man tuzhe kokhayu","Ukrainian"],
    ["Te sakam","Macedonian"],["Volim te","Serbian"],["Të dua","Albanian"]
  ];

  let W=0,H=0,dpr=1,stars=[],start=performance.now(),bloomStart=performance.now(),time=0;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function resize(){
    dpr=Math.min(devicePixelRatio||1,2);
    W=innerWidth;H=innerHeight;
    sky.width=Math.round(W*dpr);sky.height=Math.round(H*dpr);
    sctx.setTransform(dpr,0,0,dpr,0,0);
    const r=rose.getBoundingClientRect();
    rose.width=Math.round(r.width*dpr);rose.height=Math.round(r.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    stars=Array.from({length:Math.floor(W*H/5200)},()=>({
      x:Math.random()*W,y:Math.random()*H,r:.3+Math.random()*1.25,
      phase:Math.random()*Math.PI*2,speed:.4+Math.random()*1.3
    }));
  }
  function drawSky(t){
    sctx.clearRect(0,0,W,H);
    for(const p of stars){
      const a=.25+.65*(.5+.5*Math.sin(t*.001*p.speed+p.phase));
      sctx.globalAlpha=a;sctx.fillStyle="#ffe6fb";
      sctx.beginPath();sctx.arc(p.x,p.y,p.r,0,Math.PI*2);sctx.fill();
      if(p.r>1.2){sctx.strokeStyle="#ffd5f2";sctx.lineWidth=.5;sctx.beginPath();sctx.moveTo(p.x-3,p.y);sctx.lineTo(p.x+3,p.y);sctx.moveTo(p.x,p.y-3);sctx.lineTo(p.x,p.y+3);sctx.stroke();}
    }
    sctx.globalAlpha=1;
  }
  function textAt(text,x,y,angle,size,alpha,color){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.font=`${size}px "Cormorant Garamond", Georgia, serif`;
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.globalAlpha=alpha;ctx.shadowColor=color;ctx.shadowBlur=9;
    ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore();
  }
  function lineWords(points,phrase,size,color,alpha=1){
    for(let i=0;i<points.length;i++){
      const p=points[i],q=points[(i+1)%points.length];
      const angle=Math.atan2(q.y-p.y,q.x-p.x);
      textAt(phrase,p.x,p.y,angle,size,alpha,color);
    }
  }
  function drawRose(t){
    const rect=rose.getBoundingClientRect(),w=rect.width,h=rect.height;
    ctx.clearRect(0,0,w,h);
    const cx=w/2, cy=h*.47;
    const bloom=clamp((t-bloomStart)/2100,0,1);
    const ease=1-Math.pow(1-bloom,3);
    const scale=Math.min(w/390,h/390)*(.88+.12*ease);
    ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);
    const pulse=1+Math.sin(t*.0013)*.012;
    ctx.scale(pulse,pulse);
    // Petal layers: text follows gently curling rose-shaped loops.
    const layers=8;
    for(let layer=0;layer<layers;layer++){
      const pts=[];
      const n=layer<3?145:115;
      const rot=layer*.39+t*.000035*(layer%2?1:-1);
      const radius=18+layer*8;
      for(let i=0;i<n;i++){
        const a=i/n*Math.PI*2;
        const petal=1+.24*Math.cos(5*a+rot)+.08*Math.sin(9*a-layer);
        const r=(radius+layer*2)*petal;
        const x=Math.cos(a+rot)*r*(1.12-layer*.025);
        const y=Math.sin(a+rot)*r*(.75-layer*.012);
        pts.push({x,y});
      }
      const phrase=phrases[(layer*7)%phrases.length][0];
      lineWords(pts,phrase,layer<3?9.3:8.5,layer%3===0?"#ffd0f0":"#ff80cf",.78+layer*.025);
    }
    // Spiral heart of the flower, also written in many languages.
    for(let turn=0;turn<8;turn++){
      const pts=[];
      for(let i=0;i<105;i++){
        const a=i/104*Math.PI*2;
        const r=4+turn*4.1+i*.055;
        pts.push({x:Math.cos(a+turn*.25)*r,y:Math.sin(a+turn*.25)*r*.72});
      }
      lineWords(pts,phrases[(turn*5+3)%phrases.length][0],8.2,"#ffe0f5",.82);
    }
    // A few glowing pollen sparks around the petals.
    for(let i=0;i<85;i++){
      const a=i*2.399+t*.00012,r=104+(i%7)*5;
      const x=Math.cos(a)*r,y=Math.sin(a)*r*.7;
      ctx.globalAlpha=.35+.45*(.5+.5*Math.sin(t*.002+i));
      ctx.fillStyle=i%3?"#ff9bdc":"#fff0fa";ctx.shadowColor="#ff74c9";ctx.shadowBlur=8;
      ctx.beginPath();ctx.arc(x,y,1+(i%3)*.35,0,Math.PI*2);ctx.fill();
    }
    // Stem and two leaves, built from flowing words.
    ctx.globalAlpha=1;ctx.shadowBlur=7;ctx.shadowColor="#63f5b8";
    ctx.strokeStyle="#79f4b7";ctx.lineWidth=2.1;ctx.beginPath();
    ctx.moveTo(0,75);ctx.bezierCurveTo(-3,125,7,170,0,226);ctx.stroke();
    ctx.shadowBlur=0;
    function leaf(dir,y){
      ctx.save();ctx.translate(0,y);ctx.scale(dir,1);
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(22,-24,56,-26,75,-5);ctx.bezierCurveTo(54,14,23,17,0,0);ctx.strokeStyle="#77efb2";ctx.lineWidth=1.6;ctx.stroke();
      for(let j=0;j<8;j++){const x=8+j*8,yy=-2-Math.sin(j/8*Math.PI)*12;textAt(["I love you","Te amo","أحبك","Je t’aime"][j%4],x,yy,-.12,7.2,.85,"#8affc6");}
      ctx.restore();
    }
    leaf(-1,154);leaf(1,190);
    textAt("♡",0,238,0,12,.9,"#9affcf");
    ctx.restore();
    // Bloom dust trails.
    ctx.save();ctx.globalAlpha=.45;
    for(let i=0;i<34;i++){
      const a=i*2.4+t*.00017,r=125+Math.sin(t*.001+i)*13;
      const x=cx+Math.cos(a)*r*scale,y=cy+Math.sin(a)*r*.72*scale;
      ctx.fillStyle="#ff9edc";ctx.shadowColor="#ff6ec7";ctx.shadowBlur=8;
      ctx.beginPath();ctx.arc(x,y,1,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  let lastPhrase=-1;
  function rotateTranslation(t){
    const index=Math.floor(t/2600)%phrases.length;
    if(index!==lastPhrase){
      lastPhrase=index;
      const p=phrases[index][0];
      translation.textContent=p+"  ·  "+phrases[(index+11)%phrases.length][0]+"  ·  "+phrases[(index+23)%phrases.length][0];
    }
  }
  function frame(t){
    time=t;drawSky(t);drawRose(t);rotateTranslation(t);
    requestAnimationFrame(frame);
  }
  function bloomAgain(){
    bloomStart=performance.now();
    buttonText.textContent="Watch it bloom";
    setTimeout(()=>buttonText.textContent="Make it bloom again",2200);
  }
  button.addEventListener("click",bloomAgain);
  window.addEventListener("resize",resize);
  document.fonts.ready.then(()=>{resize();requestAnimationFrame(frame);});
  if(reduced){buttonText.textContent="Bloom the rose";}
})();
