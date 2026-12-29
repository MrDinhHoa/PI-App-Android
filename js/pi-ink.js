/* Mỗi cặp xy là một điểm trên lưới 0–9. Dấu cách tách nét bút. */
window.piInk = (() => {
  const patterns = [
    ['5021131628597886837150','5022132638496886847250'],
    ['235059','5059','235059 2979'],
    ['225071832989','237182842989','235080832989'],
    ['215071735475875928','2150804565866929','208045876929'],
    ['602696 7079','202686 7079','60702686 6069'],
    ['80202544658688693927','80202474876929','80202575876929'],
    ['70322327597886745525','702226386988856426','502225386988856425'],
    ['208039','208039 3474','22208049'],
    ['50212345768759272645837250','5021223476876959273654727150','50212345867859272645837250'],
    ['84753523507187895929','80252523507184895929','8575352250718359','8122537583 8189']
  ];

  const parse = s => s.split(' ').map(line => line.match(/../g).map(p => [+p[0],+p[1]]));
  const guide = n => parse(patterns[n][0]);
  // Compare both directions so an extra stroke or an incomplete loop adds error.
  function sample(lines) {
    const pts = lines.flat(), xs=pts.map(p=>p[0]), ys=pts.map(p=>p[1]);
    const x=Math.min(...xs), y=Math.min(...ys), w=Math.max(...xs)-x, h=Math.max(...ys)-y;
    if (!h || w>1.55*h) return [];
    const out=[];
    for(const line of lines) {
      for(let i=1;i<line.length;i++) {
        const [a,b]=line[i-1], dx=line[i][0]-a, dy=line[i][1]-b;
        const count=Math.ceil(36*Math.hypot(dx,dy)/h);
        for(let j=0;j<count;j++) out.push([(a+dx*j/count-x-w/2)/Math.max(w*1.42,h*.85),(b+dy*j/count-y)/h]);
      }
    }
    return out;
  }
  const refs=patterns.map(group=>group.map(s=>sample(parse(s))));
  function distance(a,b) {
    let sum=0;
    for(const [x,y] of a) {
      let best=2;
      for(const p of b) best=Math.min(best,(x-p[0])**2+(y-p[1])**2);
      sum+=best;
    }
    return sum/a.length;
  }
  function read(lines) {
    const ys=lines.flat().map(p=>p[1]);
    if(!ys.length || Math.max(...ys)-Math.min(...ys)<45) return null;
    const points=sample(lines);
    if(!points.length || points.length>1500) return null;
    const ranks=refs.map((group,n)=>({n,d:Math.min(...group.map(r=>distance(r,points)+distance(points,r)))})).sort((a,b)=>a.d-b.d);
    return ranks[0].d>.044 || ranks[1].d-ranks[0].d<.001 ? null : ranks[0].n;
  }
  function pad(n,change) {
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    canvas.width=canvas.height=360;
    canvas.setAttribute('aria-label','Ô viết số');
    let lines=[], id=null, frame;
    function draw(step=0) {
      ctx.clearRect(0,0,360,360);
      ctx.lineCap=ctx.lineJoin='round';
      function stroke(path,color,width,dash=[]) {
        ctx.strokeStyle=color; ctx.lineWidth=width; ctx.setLineDash(dash);
        ctx.beginPath();
        path.forEach(([x,y])=>ctx.lineTo(x,y));
        ctx.stroke();
      }
      if(n!==null) {
        const paths=guide(n).map(l=>l.map(([x,y])=>[45+x*30,45+y*30]));
        paths.forEach(l=>stroke(l,'#a2bcd7',12,[6,19]));
        const segments=paths.flatMap(l=>l.slice(1).map((p,i)=>[l[i],p]));
        const t=step*segments.length, [a,b]=segments[Math.floor(t)%segments.length];
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
        ctx.save(); ctx.translate(...a.map((v,i)=>v+(b[i]-v)*(t%1)));ctx.rotate(angle);
        stroke([[-14,-10],[0,0],[-14,10]],'#ed763a',8);ctx.restore();
      }
      lines.forEach(l=>stroke(l,'#2254ac',15));
    }
    function clear() {
      cancelAnimationFrame(frame); lines=[]; id=null; draw(); change();
    }
    function demo() {
      clear();
      const start=performance.now();
      function tick() {
        if(!canvas.isConnected) return;
        const t=(performance.now()-start)/3500;
        if(t>=1) return draw();
        draw(t); frame=requestAnimationFrame(tick);
      }
      tick();
    }
    function move(e) {
      if(e.pointerId!==id) return;
      const r=canvas.getBoundingClientRect();
      lines[lines.length-1].push([(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*360/r.height]);
      draw();
    }
    canvas.onpointerdown=e=>{
      if(id!==null || !e.isPrimary) return;
      cancelAnimationFrame(frame);change();id=e.pointerId;
      canvas.setPointerCapture(id);lines.push([]);move(e);
    };
    canvas.onpointermove=move;
    canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(e.pointerId===id) id=null};
    draw();
    return {canvas,clear,demo,read:()=>read(lines)};
  }
  return {pad,read,guide};
})();
