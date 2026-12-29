// Shared coordinates keep the three machines in the same place throughout 1.1 and 1.2.
function drawCluster(host, lesson, step) {
  const recovery = lesson === 2, wrap = step === 6;
  const down = recovery ? step > 1 : step === 3;
  const single = !recovery && step <= 1;
  const ink = 'var(--ink)', blue = 'var(--accent)', gray = 'var(--muted)';
  const red = 'var(--bad)', green = 'var(--ok)', line = 'var(--dot)';
  const box = (x,y,w,h,fill='var(--card)',stroke=line,r=11,dash='') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="${dash || 'none'}"/>`;
  const text = (x,y,label,color=ink,size=16,weight=600,anchor='start') =>
    `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${label}</text>`;
  const path = (d,color=blue,dash='none') =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
  const group = (id,x,y,body) => `<g id="${host.id}-${id}" transform="translate(${x} ${y})">${body}</g>`;
  function sticker(id,x,y,label) {
    const w = label.length * 7.9 + 20;
    return `<g data-for="${host.id}-${id}">${box(x-w/2,y-12,w,24,'#b94309','none',12)}${text(x,y+5,label,'white',14,700,'middle')}</g>`;
  }
  const icons = {
    note:'M3 2H21V16L15 22H3Z M15 22V16H21 M7 8H17 M7 12H13',
    pulse:'M1 12H6L9 4L14 20L17 12H23',
    copies:'M3 3H17V7 M3 3V17H7 M8 8H21V21H8Z M12 14H17 M14.5 11.5V16.5',
    route:'M2 12H9Q12 12 12 9V7Q12 4 15 4H22M18 1L22 4L18 7M9 12Q12 12 12 15V17Q12 20 15 20H22M18 17L22 20L18 23',
    update:'M3 9A9 9 0 0 1 20 7L21 8M21 3V8H16 M21 15A9 9 0 0 1 4 17L3 16M3 21V16H8',
    server:'M1 3H23V10H1ZM1 14H23V21H1ZM5 6.5H8M5 17.5H8'
  };
  const icon = (name,x,y,color=blue) => `<g transform="translate(${x} ${y})">${path(icons[name],color)}</g>`;
  let left = '', right = '';
  const issues = ['5 copies of v2','No heartbeat','2 Pods requested','2 Pods assigned'];
  const terms = ['etcd','API server','Controller manager','Scheduler'];
  if (recovery && step === 1) {
    left = text(6,20,'Before bed',gray);
    const route = [
      ['app.yaml', 'File on your laptop'],
      ['kubectl', 'Sends the request'],
      ['API server', 'Checks the request'],
      ['etcd', 'Stores the plan']
    ];
    route.forEach(([name, action], i) => {
      const y = 30 + 62*i;
      left += group('route'+i,5,y,box(0,0,284,44,i === 3 ? 'var(--soft)' : 'var(--card)',i===3?blue:line)
        +text(12,28,name,blue,16,700)+text(271,28,action,ink,15,500,'end'));
      if (i < 3) left += path(`M147 ${y+45}v14m-4-4 4 4 4-4`);
    });
  } else if (recovery) {
    left = wrap ? '' : text(6,20,'Recovery',gray);
    for (let i=0; i<Math.min(4,step); i++) {
      const y = 32+i*61, active = step===i+1;
      const badge = wrap ? sticker('job'+i,118,25,terms[i]) : text(48,31,issues[i],i===1?red:ink);
      left += group('job'+i,5,y,box(0,0,285,50,'var(--card)',active?blue:line)
        +icon(['note','pulse','copies','route'][i],12,13,i===1?red:blue)+badge
        + (wrap ? text(273,30,['target','heartbeat','new Pods','placement'][i],gray,14,500,'end') : text(267,31,String(i+1),gray,14,600,'end')));
      if(i) left += path(`M29 ${y-11}v10`,gray);
    }
    if (step<3) {
      left += group('gap',5,159,box(0,0,285,96,'var(--soft)','none')
        +text(15,25,'Target',gray,14)+text(112,25,'Running',gray,14)+text(209,25,'Missing',gray,14)
        +text(32,71,'5',blue,30)+text(80,69,'−',gray,24)+text(135,71,'3',ink,30)
        +text(178,69,'=',gray,24)+text(230,71,'2',red,30));
    }
    if (step===3) left+=text(12,245,'Waiting for placement',gray,15,500);

    if(wrap) left += sticker('job0',145,20,'Control plane');
  } else if (single) {
    left = box(6,43,280,190)+path('M7 81H285',line)
      +[21,33,45].map(x=>`<circle cx="${x}" cy="62" r="3" fill="${gray}"/>`).join('')
      +text(71,68,'chaigpt.com')+text(21,112,'10,000 visitors',ink,19,700)
      +box(21,127,196,34,'var(--soft)','none',10)+text(33,149,'Is anyone there?',blue,15)
      +text(21,199,'30 s per message',red)
      +text(21,219,'All requests go to machine-1',gray,14,500);
  } else {
    const rows = [
      ['route','Load balancer','Service','route'],
      ['copies','Place the copies','Scheduler','place'],
      ['pulse',down?'Replace 2 copies':'Watcher script','Self-healing','watch'],
      ['update',step===4?'Roll out v2':'Update copies','Deployment','roll']
    ];
    left = text(8,22,'chaigpt.com',ink,18);
    if(step>=5) left += group('target',6,32,box(0,0,284,43,'#ffedb5','none')+icon('note',10,9,'#754606')
      +text(44,27,'5 × v2','#674100')+(wrap?sticker('target',209,22,'Desired state'):text(262,27,'Target','#674100',15,600,'end')));
    rows.forEach(([name,label,term,id],i)=>{
      if((i===1&&!wrap)||(i===2&&step<3)||(i===3&&step<4)) return;
      const y=[84,132,180,228][i];
      left += group(id,6,y,box(0,0,284,40,'var(--card)',down&&i===2?red:line)
        +icon(name,10,8)+text(43,26,wrap?['One address','Placement','Repair','Rollout'][i]:label,ink,15)
        +(wrap?sticker(id,215,20,term):''));
    });
    if(step===4) left += text(14,155,'Machine-2 is back online',green,15);
    if(step<5) left += path('M26 31V79m-5-5 5 5 5-5');
  }
  const running = recovery ? (step>1&&step<5?3:5) : [1,5,5,3,5,4,5][step];
  right = text(14,20,running+' running',running===5?green:ink,16,700)
    + (wrap&&recovery?sticker('machine1',234,15,'Worker nodes'):text(315,20,
      recovery && step===4?'2 assigned':down&&running===3?'2 missing':!recovery&&step===5?'1 missing':'',gray,15,600,'end'));
  const distribution = step===0&&!recovery?[1,0,0]:[2,2,1];
  for(let i=0;i<3;i++){
    const failed = down && i===1, y=32+82*i;
    const count=distribution[i];
    let machine = box(0,0,306,72,'var(--card)',failed?red:single&&i===0?blue:line,11,failed?'5 4':'')
      +icon('server',12,5,failed?red:blue)+text(45,23,'machine-'+(i+1))
      + (recovery && step===4 && !failed ? text(290,23,'2 GiB available',gray,14,600,'end') : '')
      + (failed?text(290,23,'Offline',red,14,700,'end'):wrap&&recovery?
        sticker('machine'+(i+1),243,17,i===0?'kubelet':'kube-proxy'):'');
    if(!count) machine+=text(14,55,'Empty',gray,15,500);
    for(let j=0;j<count;j++){
      const missing=failed||(!recovery&&step===5&&i===2);
      const version = step===0?'chaigpt:v1':recovery||step>=5||step===4&&i===0&&j===0?'v2':'v1';
      const x=13+j*94,w=step===0?126:86;
      machine+=box(x,34,w,28,missing?'none':'var(--soft)',missing?red:blue,7,missing?'4 3':'')
        +text(x+w/2,54,missing?'× lost':version,missing?red:blue,15,700,'middle');
    }
    if(recovery&&!failed&&step>=4){
      const x=13+count*94,ready=step>=5;
      machine+=box(x,34,86,28,ready?'var(--okSoft)':'none',ready?green:blue,7,ready?'':'4 3')
        +text(x+43,54,ready?'v2 ✓':'2 GiB',ready?green:blue,15,700,'middle');
    }
    right+=group('machine'+(i+1),14,y,machine);
  }
  let links='';
  const targets=single?[0]:down?[0,2]:[0,1,2];
  if(!recovery||step>=4) {
    const start=recovery?232:single?144:104;
    links=targets.map(i=>{
      const y=68+i*82;
      if (start===y) return path(`M0 ${y}H59m-6-5 6 5-6 5`,blue,'5 4');
      return path(`M0 ${start}H10Q24 ${start} 24 ${start+(y>start?12:-12)}V${y+(y>start?-12:12)}Q24 ${y} 36 ${y}H59m-6-5 6 5-6 5`,blue,recovery?'5 4':'none');
    }).join('');
  }
  if(recovery&&step>=2) links+=path('M60 150H40Q30 150 30 140V128Q30 118 20 118H2m6-5-6 5 6 5',red,'4 4');
  const desc = recovery?['','Before bed, kubectl reads app.yaml. The API server checks the request and saves the plan in etcd.','Machine-2 has stopped checking in.','Two new Pods requested.','Each remaining worker has 2 GiB available. One Pod requesting 2 GiB is assigned to each, but neither has started.','Both replacements are ready.','Control plane and worker nodes.'][step]:
    ['All traffic goes to machine-1. Two machines are empty.','Five copies, but traffic still goes to machine-1.','Traffic now reaches all three machines.','Machine-2 is offline. Two copies are lost.','One copy has switched to v2. Four still run v1.','The target is five copies of v2. One is missing.','All five copies run v2.'][step];
  host.setAttribute('aria-label',desc+' '+running+' copies running.');
  if(single) links = path('M-70 144H0') + links;
  const svg = (width,body) => `<svg viewBox="0 0 ${width} 274" aria-hidden="true">${body}</svg>`;
  host.innerHTML = svg(290,left) + svg(48,links) + svg(327,right);
}
