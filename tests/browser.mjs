// Run with Node 22+ and a local Chromium-family browser. No course server required.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

const profile = await mkdtemp(join(tmpdir(),'course-check-'));
const browser = spawn(process.env.CHROME_BIN || 'chromium', [
  '--headless', '--no-first-run', '--disable-background-networking',
  '--user-data-dir='+profile, '--remote-debugging-port=0', 'about:blank'
], {stdio:['ignore','ignore','pipe']});
const deadline = setTimeout(()=>browser.kill(),120000);
let socket;
try {
  const port = await new Promise((resolve,reject)=>{
    browser.once('error',reject);
    browser.once('exit',()=>reject(Error('Browser closed before startup')));
    browser.stderr.on('data',chunk=>{
      const match = String(chunk).match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);
      if (match) resolve(match[1]);
    });
  });
  const tabs = await (await fetch('http://127.0.0.1:'+port+'/json')).json();
  socket = new WebSocket(tabs.find(tab=>tab.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
  let serial = 0;
  const pending = new Map(), errors = [];
  socket.onmessage = event=>{
    const reply = JSON.parse(event.data);
    if (reply.method==='Runtime.exceptionThrown') errors.push(reply.params.exceptionDetails.text);
    if (!pending.has(reply.id)) return;
    const {resolve,reject} = pending.get(reply.id);
    pending.delete(reply.id);
    if (reply.error) reject(Error(reply.error.message));
    else resolve(reply.result);
  };
  socket.onclose = ()=>{for (const request of pending.values()) request.reject(Error('Browser closed'));};
  function send(method,params={}) {
    const id=++serial;
    return new Promise((resolve,reject)=>{
      pending.set(id,{resolve,reject});
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  async function evaluate(expression) {
    const reply = await send('Runtime.evaluate',{expression,returnByValue:true});
    if (reply.exceptionDetails) throw Error(reply.exceptionDetails.exception.description);
    return reply.result.value;
  }
  async function open(file) {
    await send('Page.navigate',{url:new URL(file, process.env.COURSE_URL || new URL('../',import.meta.url)).href});
    for (let retry=0;retry<100;retry++) {
      await pause(50);
      if (await evaluate('window.course?.page==='+JSON.stringify(file)+' && document.readyState==="complete"')) return;
    }
    throw Error('Page did not load: '+file);
  }
  // Serialized into the isolated test page. Only interact with the course UI.
  function exercise() {
    const $ = selector => document.querySelector(selector);
    const check = (value,message)=>{if(!value)throw Error(course.page+' '+message);};
    check($('nav .on').getAttribute('href')===course.page,'wrong active link');
    check($('nav details a') && document.querySelectorAll('nav details a').length===course.pages.length,'missing links');
    if ($('#answer')) {
      $('#tabQ').click();
      const fill = value=>{
        $('#answer').value=value;
        $('#answer').dispatchEvent(new Event('input'));
      };
      fill('wait');
      check($('#see').disabled,'short answer accepted');
      fill('Check the current state before changing anything.');
      $('#see').click();
      check(!$('#see').disabled,'answer locked');
    }
    const dots = $('#dots').children;
    const quiz = course.page.endsWith('-q.html');
    check(dots.length>=4,'missing steps');
    if (quiz && $('#again')) $('#again').click();
    for (let i=0;i<dots.length;i++) {
      check(!dots[i].disabled,'step locked '+i);
      dots[i].click();
      check($('#body').innerText.length>4 && $('#body').offsetWidth,'empty step '+i);
      check(document.documentElement.scrollWidth<=innerWidth+1,'page overflow '+i);
      for (const choice of document.querySelectorAll('.choices button')) {
        choice.click();
        check(choice.getAttribute('aria-pressed')==='true','diagram failed');
      }
      if (quiz && i<dots.length-1) {
        const answering = !$('.opts button').disabled;
        $('.opts button').click();
        if (answering) check(document.activeElement === $('.why'),'feedback not focused');
        check($('.why') && !$('.opts button:enabled'),'missing feedback');
      }
    }
    if (quiz) {
      if (course.page==='9-q.html') {
        check($('#finish').open && $('#finish-title').textContent.includes('1M users'), 'missing celebration');
        check(!$('.confetti'), 'reduced motion ignored');
        $('#review-score').click();
        check(!$('#finish').open, 'review blocked');
      }
      $('#again').click();
      check($('#dots').lastElementChild.disabled,'score did not reset');
      if (course.modules[course.page[0]].quiz) {
        course.modules[course.page[0]].quiz.questions.forEach((question,i)=>{
          dots[i].click();
          $('.opts').children[question.a].click();
        });
        $('#dots').lastElementChild.click();
        if (course.page==='9-q.html') {
          check($('#finish-score').textContent.includes('3 of 3'),'wrong final score');
          check($('#finish').scrollWidth<=innerWidth,'celebration overflow');
          $('#review-score').click();
        }
        check($('#body').innerText.includes('3 of 3'),'wrong score');
      }
    }
    function checkDrawer(selector) {
      const panel = $(selector);
      const theme = $('#theme');
      for (const top of [0, panel.scrollHeight]) {
        panel.scrollTop = top;
        check(!theme.getClientRects().length ||
          theme.getBoundingClientRect().right <= panel.getBoundingClientRect().left,
          'theme overlaps '+selector);
      }
      panel.scrollTop = 0;
    }
    $('#ktoggle').click();
    checkDrawer('#kit');
    check(document.body.classList.contains('kopen'),'kit closed');
    if (!quiz) {
      const mode = course.isLab(course.page) ? 'Hands-on lab' : 'Walkthrough';
      check($('.crumb').textContent.includes(mode),'missing practice label');
    }
    if (course.page==='9-3.html') {
      const files = [...document.querySelectorAll('#kit .download')];
      check(files.length===5,'missing lab download');
      for (const link of files) {
        const yaml = decodeURIComponent(link.href.split(',')[1]).trim();
        check(yaml===link.parentElement.querySelector('pre').textContent.trim(),'download differs from Kit');
        check(link.download.endsWith('.yaml'),'wrong file extension');
      }
      $('#kq').value='app: teas';
      $('#kq').dispatchEvent(new Event('input'));
      check($('.ktabs .on').dataset.k==='y' && $('.yf[open]'),'YAML search failed');
    }
    $('#jtoggle').click();
    check(document.body.classList.contains('jopen'),'journey closed');
    checkDrawer('#journey');
    $('#jtoggle').click();
    check($('#theme').getClientRects().length, 'theme missing after closing drawer');
    return dots.length;
  }
  await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  for (const width of [375,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    await open('index.html');
    const pages = await evaluate('course.pages');
    assert.ok(await evaluate('document.querySelector("footer i").getBoundingClientRect().bottom >= document.documentElement.scrollHeight - 16'));
    assert.ok(await evaluate('document.querySelector(".about h2").textContent==="About the course"'));
    assert.ok(await evaluate('document.body.scrollWidth<=innerWidth'));
    assert.ok(await evaluate('document.querySelector("#syllabus").inert'));
    await evaluate('document.querySelector("#toggle").click()');
    assert.ok(await evaluate('!document.querySelector("#syllabus").inert'));
    assert.equal(await evaluate('document.querySelectorAll("#syllabus details").length'),10);
    await evaluate('document.querySelector("#syllabus details:last-of-type summary").click()');
    assert.ok(await evaluate('document.querySelector("#syllabus details:last-of-type a.quiz").offsetWidth>0'));

    assert.equal(await evaluate('document.querySelectorAll("#syllabus details a").length'),pages.length);
    await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))');
    assert.ok(await evaluate('document.querySelector("#syllabus").inert'));
    if (width===1440) await evaluate('document.querySelector("#theme").click()');
    let states=0;
    for (const file of pages) {
      await open(file);
      states+=await evaluate('('+exercise.toString()+')()');
      assert.deepEqual(errors,[]);
    }
    await open('index.html');
    assert.equal(await evaluate('document.querySelector(".resume").getAttribute("href")'),pages.at(-1));
    assert.ok(await evaluate('document.querySelector("#syllabus .recent").closest("details").open'));
    if (width===1440) {
      await open('1-1.html');
      await evaluate('document.querySelector("#jtoggle").click()');
      await open('1-2.html');
      assert.ok(await evaluate('document.body.classList.contains("jopen") && document.querySelector("#journey .cur").getBoundingClientRect().bottom <= innerHeight'));
    }
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    await open('9-q.html');
    await evaluate('document.querySelector("#next").click()');
    assert.ok(await evaluate('document.querySelector("#finish").open && document.querySelectorAll(".confetti i").length>0'));
    await evaluate('document.querySelector("#replay").click()');
    assert.equal(await evaluate('document.querySelectorAll(".confetti").length'),1);
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    console.log(width+'px: '+pages.length+' pages, '+states+' steps and quiz states');
  }
} finally {
  clearTimeout(deadline);
  socket?.close();
  if (browser.pid && browser.exitCode===null && !browser.signalCode) {
    const exited = once(browser,'exit');
    browser.kill();
    await exited;
  }
  await rm(profile,{recursive:true,force:true,maxRetries:3});
}
