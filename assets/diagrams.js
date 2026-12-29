// Each row is a learner-controlled snapshot. No timers or automatic replay.
course.experiments = {
  '3.2.7': {
    label:'Replay the deletion',
    states:[
      ['Before','Target 5','v2 v2 v2 v2 v2','All five are ready.'],
      ['Deleted','Target 5','v2 v2 v2 v2','One active Pod is missing.'],
      ['Replaced','Target 5','v2 v2 v2 v2 new','New name, same recipe.']
    ]
  },
  '4.2.4': {
    label:'Follow the rollout',
    states:[
      ['Loading','5 ready · 1 starting','v2 v2 v2 v2 v2 wait','The extra Pod is downloading.'],
      ['Ready','6 ready','v2 v2 v2 v2 v2 v3','The first v3 Pod is available.'],
      ['Retire one','5 ready','v2 v2 v2 v2 v3','There is room for another v3 Pod.'],
      ['Finish','5 ready','v3 v3 v3 v3 v3','The old set is scaled to zero.']
    ]
  },
  '5.1.7': {
    label:'Which greeting does the app use?',
    states:[
      ['Before','ConfigMap · Hello','app','Running app says “Hello”.'],
      ['Edit','ConfigMap · Welcome back!','app','The current app still says “Hello”.'],
      ['Restart','ConfigMap · Welcome back!','new','New containers read “Welcome back!”.']
    ]
  },
  '6.1.4': {
    label:'Trace one connection',
    states:[
      ['Caller','Preview → chat-api:80','80','The helper uses the Service port.'],
      ['Mapping','Service port → targetPort','80 → 8080','The Service sends traffic to a ready Pod.'],
      ['Pod','ChaiGPT listens here','8080','The app still listens on 8080.']
    ]
  },
  '7.3.7': {
    label:'Where is first-chat?',
    states:[
      ['Write','Original Pod writes','Pod → PVC → Disk','The marker lives on the disk.'],
      ['Delete Pod','The claim survives','PVC → Disk','Only the Pod is gone.'],
      ['Read','Replacement mounts the claim','new → PVC → Disk','The same marker is still there.']
    ]
  },
  '8.3.6': {
    label:'Inspect readiness over time',
    states:[
      ['15s','Starting · no traffic','0/1','Loading the model. No restarts.'],
      ['80s','Ready · accepts traffic','1/1','The model has loaded.'],
      ['90s','Busy · temporarily unready','0/1','The queue fills. Still zero restarts.'],
      ['110s','Ready again','1/1','The queue clears without a restart.']
    ]
  },
  '9.2.4': {
    label:'Try each Service selector',
    states:[
      ['app=teas','No matching Pods','0','The Pods carry app=tea.'],
      ['app=tea','Two matching Pods','tea tea','Both Pods match the corrected selector.']
    ]
  }
};
course.diagram = function (id, target) {
  const example = course.experiments[id];
  if (!example) return;
  const statuses = document.createElement('div');
  statuses.className = 'sample';
  statuses.setAttribute('aria-live','polite');
  const controls = document.createElement('div');
  controls.className = 'choices';
  target.replaceChildren(example.label,controls,statuses);
  function select(i) {
    const [,headline,units,note] = example.states[i];
    const cells = units.split(' ').map(text =>
      text === '→' ? '→' : '<span data-unit="'+text+'">'+text+'</span>').join('');
    statuses.innerHTML = '<b>'+headline+'</b><div class="units">'+cells+'</div><small>'+note+'</small>';
    [...controls.children].forEach((button,n) => button.setAttribute('aria-pressed',String(n===i)));
  }
  example.states.forEach(([name],i) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => select(i);
    controls.append(button);
  });
  select(0);
};
