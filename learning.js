/* Course reading library and polymer learning demo. No AI or LMS service. */
window.Learning = (() => {
 const lectures = [
  {id:'polymer-synthesis',title:'Polymer Synthesis',pages:8,file:'assets/polymer-synthesis.pdf'},
  {id:'solar-energy',title:'Solar Energy Conversion to Solar Fuels',pages:11,file:'assets/lectures/solar-energy-conversion.pdf'},
  {id:'nanotechnology',title:'Nanotechnology for Renewable Energy',pages:10,file:'assets/lectures/nanotechnology-renewable-energy.pdf'},
  {id:'biomaterials',title:'Biomaterials',pages:17,file:'assets/lectures/biomaterials.pdf'}
 ];
 const sections = [
  {title:'From one part to many',page:1,time:'3 min',summary:'Distinguish a monomer from a polymer.',text:'A monomer is a building block used to make a polymer. A polymer is a large molecule made by bonding many such building blocks together. Think of individual paper clips connected into a long chain: each clip stands for one repeat unit.',detail:'The handout illustrates styrene becoming polystyrene. In an addition polymer, the monomer’s double bond changes as a chain forms; the repeat unit in the chain is not identical in bonding to the free monomer.',takeaway:'Monomer = starting building block. Polymer = the resulting large molecule.',q:'What is the relationship between a monomer and a polymer?',answer:'Monomers are building blocks that bond together to form a polymer.'},
  {title:'Count the repeat units',page:3,time:'4 min',summary:'Use DP = M / M₀ to estimate chain length.',text:'Degree of polymerization (DP) describes how many repeat units are in a polymer chain. The handout gives DP = M / M₀, where M is the polymer molecular weight and M₀ is the repeat-unit formula weight. Use matching mass units so they cancel.',detail:'For polyethylene, the repeat unit is C₂H₄, approximately 28 g/mol using rounded atomic masses. For the handout’s 150,000 g/mol example: DP ≈ 150,000 ÷ 28 ≈ 5,357 repeat units. This simplified calculation neglects end groups; more precise atomic masses give a slightly different result.',takeaway:'Divide the whole chain’s molecular weight by the weight of one repeat unit.',q:'A polyethylene sample has M = 150,000 g/mol and M₀ ≈ 28 g/mol. What is its approximate DP?',answer:'DP ≈ 150,000 / 28 ≈ 5,357 repeat units (rounded masses; end groups neglected).'},
  {title:'Build through step growth',page:4,time:'3 min',summary:'See how small molecules and chains combine.',text:'In step-growth polymerization, molecules with two or more reactive functional groups form covalent bonds. Monomers can join into dimers, dimers can join other molecules, and chains can react with other chains.',detail:'The handout describes molecular weight increasing gradually as small species combine. High molecular weight generally requires very high conversion of functional groups. The source includes condensation examples such as polyamides and polyesters; step growth is a growth mechanism, and not every step-growth reaction releases a small molecule.',takeaway:'Reactive groups throughout the mixture can combine; growth is not restricted to one active chain end.',q:'Can two growing chains react with each other in step-growth polymerization?',answer:'Yes. Molecules of different sizes can react through their functional groups, including chains reacting with chains.'},
  {title:'Grow at an active end',page:6,time:'3 min',summary:'Follow initiation and propagation.',text:'In the chain-growth example in the handout, an initiator reacts with a monomer’s double bond to create an active center. During propagation, this active center adds another monomer and the chain grows.',detail:'Successive monomer additions occur at active growing chains. High molecular weight can be reached early, even while much monomer remains. The handout introduces initiation, propagation, and termination; termination details depend on the specific polymerization chemistry.',takeaway:'Chain growth adds monomers successively to active growing chains.',q:'What happens during propagation in chain-growth polymerization?',answer:'Monomers add successively at an active growing chain, extending it.'},
  {title:'Put the mechanisms side by side',page:8,time:'3 min',summary:'Compare where growth happens and when long chains appear.',text:'Step growth allows reactions between molecules of many sizes throughout the mixture. Chain growth adds monomer units to active growing chains. These different growth patterns explain why their molecular-weight development differs.',detail:'Use page 8 as a comparison guide: step growth builds molecular weight gradually; chain growth can produce long chains early. The table is a teaching summary, not a universal rule for every chemistry. Use the reaction mechanism to justify your comparison.',takeaway:'Ask two questions: What reacts with what? When do long chains appear?',q:'Which mechanism can produce high molecular weight early: step growth or chain growth?',answer:'Chain growth can produce high molecular weight early. Step growth generally needs very high functional-group conversion.'}
 ];
 const quiz=[
  {s:0,q:'Which description best fits a monomer?',options:['A starting building block for a polymer','Any finished long chain','The number of units in a chain'],right:0,why:'Monomers are the starting building blocks. DP counts repeat units, while a polymer is the large molecule formed.'},
  {s:1,q:'Using M₀ = 28 g/mol, what is DP for polyethylene with M = 150,000 g/mol?',options:['28 repeat units','About 5,357 repeat units','About 150,000 repeat units'],right:1,why:'DP = M / M₀ = 150,000 / 28 ≈ 5,357. The g/mol units cancel.'},
  {s:2,q:'Which reaction is consistent with step growth?',options:['Only a monomer can react with an active chain end','Two chains react through their functional groups','All chains stop reacting after forming dimers'],right:1,why:'Step growth allows reactions between species of different sizes, including chain-to-chain reactions.'},
  {s:3,q:'In the illustrated chain-growth mechanism, propagation means…',options:['Breaking every polymer into monomers','Adding monomers to an active growing chain','Only joining two finished inactive chains'],right:1,why:'During propagation, the active growing chain adds monomer units successively.'},
  {s:4,q:'Long chains appear early while substantial monomer remains. Which mechanism does this suggest?',options:['Step growth','Neither mechanism','Chain growth'],right:2,why:'Chain growth can reach high molecular weight early. Step growth typically requires very high conversion to form long chains.'}
 ];
 let state, index=0, mode='read', chain=3, card=0, revealed=false, queue=null, qi=0, response=null, confidence='Not sure yet';
 const storageKey='little-steps.learning.v1';
 function init(){if(state)return;const saved=readStored(storageKey,{});state={completed:[],notes:[],known:[],custom:[],attempts:{},assigned:[0,1,2,3,4],drafts:{},readingId:'polymer-synthesis',...saved};index=Math.max(0,Math.min(4,Number(state.current)||0));}
 function save(){state.current=index;writeStored(storageKey,state);}
 function source(page,label='View source'){return `<a class="source-link" href="assets/polymer-synthesis.pdf#page=${page}" target="_blank" rel="noopener">${label} · p. ${page} ↗</a>`;}
 function bindSettings(){$('#practice-settings').onclick=()=>{dialog('Choose practice topics',`<p>Choose the concepts you want to include in your practice questions. Your preferences save in this browser.</p><form id="assignment-form">${sections.map((s,i)=>`<label class="assignment-option"><input type="checkbox" name="objective" value="${i}" ${state.assigned.includes(i)?'checked':''}>${s.title}</label>`).join('')}<button class="primary">Save preferences</button></form>`);$('#assignment-form').onsubmit=e=>{e.preventDefault();const selected=[...document.querySelectorAll('[name=objective]:checked')].map(e=>Number(e.value));if(!selected.length){toast('Choose at least one learning objective.');return;}state.assigned=selected;queue=null;qi=0;response=null;save();$('#info-dialog').close();show();toast('Practice preferences saved.');};};}

 function nav(){return `<nav class="learning-nav" aria-label="Learning tools">${[['lesson','📖 Lesson'],['textbook','📚 Reading'],['notebook','📓 Notebook'],['flashcards','🗂️ Flashcards'],['recall','💭 Practice']].map(([id,label])=>`<a href="#/${id}" ${route===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`;}
 function shell(title,subtitle,body,subject='POLYMER SYNTHESIS'){return `<section class="learning-page${route==='lesson'?' guided-lesson':''}"><a class="back" href="#/">← My learning space</a>${nav()}<header class="learning-heading">${subject?`<span class="eyebrow">${esc(subject)}</span>`:''}<h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</header>${body}${route==='textbook'?'':'<p class="saved-note">Your progress and notes save in this browser. Use the source links to revisit the course reading.</p>'}</section>`;}
 function markup(text){let out=esc(text);for(const n of state.notes.filter(n=>n.section===index&&n.quote)){const q=esc(n.quote);if(out.includes(q))out=out.replace(q,`<mark>${q}</mark>`);}return out;}
 function diagram(){if(index===1)return `<div class="visual-panel"><span class="eyebrow">TRY THE CALCULATION</span><h3>How many repeat units?</h3><label>Polymer molecular weight (g/mol)<input id="mass" type="number" min="28" max="10000000" value="150000"></label><div class="formula" id="dp-result">150,000 ÷ 28 ≈ <strong>5,357</strong></div><p>Polyethylene repeat unit: C₂H₄ ≈ 28 g/mol.<br>Rounded masses; end groups neglected.</p></div>`;return `<div class="visual-panel"><span class="eyebrow">${index===2?'STEP GROWTH':index===3?'CHAIN GROWTH':'A MODEL OF REPEATING UNITS'}</span><div class="chain" aria-label="${chain} connected repeat units">${Array.from({length:chain},(_,i)=>`<span class="bead ${i%2?'pink':''}">${i+1}</span>`).join('<span class="bond">—</span>')}</div><p>${index===2?'Model two chains joining through reactive ends.':index===3?'Model one monomer joining an active chain end.':'Each numbered bead represents one repeat unit, not an individual atom.'}</p><button id="grow-chain">${index===2?'Join another two-unit chain':'Add one repeat unit'}</button><button id="reset-chain">Reset</button><p class="saved-note">Conceptual model; chemical bonds and reactive groups are simplified.</p></div>`;}
 function documentView(page=1,lecture=lectures[0]){return `<iframe id="reading-document" class="pdf-reader lesson-document" src="${esc(lecture.file)}#page=${page}&view=FitH" title="${esc(lecture.title)} — source document, page ${page}"></iframe>`;}
 function lesson(){const s=sections[index];return shell('A little at a time.','',`<div class="lesson-layout"><aside class="lesson-outline"><h2>Your path</h2>${sections.map((s,i)=>`<button data-section="${i}" ${i===index?'aria-current="step"':''}><span>${state.completed.includes(i)?'✓':i+1}</span><div>${s.title}<small>${s.time}${state.assigned.includes(i)?' · Assigned':''}</small></div></button>`).join('')}<a href="#/recall">Ready to practice? →</a><button id="practice-settings">Choose practice topics</button></aside><article class="lesson-content panel"><div class="control-line"><span>Section ${index+1} of 5 · ${s.time}</span>${source(s.page)}</div><h2>${s.title}</h2><div class="mode-tabs" role="group" aria-label="Learning mode">${['read','listen','visual'].map(m=>`<button data-mode="${m}" aria-pressed="${mode===m}">${{read:'Read',listen:'Listen',visual:'Explore visually'}[m]}</button>`).join('')}</div>${mode==='listen'?'<div class="audio-controls"><button id="listen" class="primary">▶ Read aloud</button><button id="stop-audio">■ Stop</button><label>Speed <select id="speech-rate"><option value="0.8">0.8×</option><option value="1" selected>1×</option><option value="1.2">1.2×</option></select></label><p id="audio-status" role="status">Uses your browser’s available voice. The text below is the transcript.</p></div>':''}${mode==='visual'?diagram():''}<div id="lesson-copy"><p>${markup(s.text)}</p><p>${markup(s.detail)}</p></div><div class="takeaway"><strong>The idea to keep</strong><p>${s.takeaway}</p></div><div class="note-tools"><button id="save-highlight">✎ Save selected passage</button><span>Select text in the two lesson paragraphs above.</span></div><label class="field-label" for="lesson-note">Make it yours</label><textarea id="lesson-note" placeholder="Explain the idea in your own words, or write a question…">${esc(state.drafts[index]||'')}</textarea><button id="save-note">+ Save note</button><div class="lesson-next"><button id="previous-section" ${index===0?'disabled':''}>← Previous</button><button class="primary" id="complete-section">${index===4?'Finish lesson':'Mark complete & continue'} →</button></div></article></div>`);}

 function textbook(){
  const lecture=lectures.find(l=>l.id===state.readingId)||lectures[0];
  const documentIcon='<svg class="lecture-icon" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 1h8l5 5v17H3V1h1Zm8 0v6h5M6 11h8M6 15h8M6 19h6"/></svg>';
  return shell('Course reading','',`<div class="reading-layout"><aside class="reading-sidebar"><h2>Course materials</h2><nav aria-label="Lectures">${lectures.map(l=>`<button class="lecture-button" data-reading="${l.id}" aria-controls="reading-document" ${l.id===lecture.id?'aria-current="true"':''}>${documentIcon}<span><span class="lecture-title">${esc(l.title)}</span><small>${l.pages} pages</small></span></button>`).join('')}</nav></aside><section class="reading-content" aria-labelledby="reading-title"><div class="document-toolbar"><div class="reading-document-heading"><h2 id="reading-title">${esc(lecture.title)}</h2></div><a class="source-link" href="${esc(lecture.file)}" target="_blank" rel="noopener" aria-label="Open ${esc(lecture.title)} PDF in a new tab">Open PDF</a></div>${documentView(1,lecture)}</section></div>`,'');
 }

 function notebook(){return shell('Keep the useful bits.','',`<div class="reading-actions"><a class="primary tool-shortcut" href="#/lesson">Return to the lesson</a><button id="export-notes" ${!state.notes.length?'disabled':''}>↓ Export notes</button></div><div class="notebook-grid">${state.notes.length?state.notes.map(n=>`<article class="panel"><span class="eyebrow">${sections[n.section].title}</span>${n.quote?`<blockquote>${esc(n.quote)}</blockquote>`:''}${n.text?`<p class="note-text">${esc(n.text)}</p>`:''}${source(sections[n.section].page)}<div class="result-actions"><button data-note-card="${n.id}">Make a flashcard</button><button data-edit-note="${n.id}">Edit note</button><button data-delete-note="${n.id}">Delete</button></div></article>`).join(''):'<div class="empty panel"><span class="empty-icon">📓</span><h2>A place for your own understanding.</h2><p>Select a passage in the guided lesson or save a note to bring it here.</p></div>'}</div>`);}
 function cards(){return sections.map((s,i)=>({id:'section-'+i,q:s.q,answer:s.answer,section:i})).concat(state.custom);}
 function flashcards(){const list=cards();card=Math.min(card,list.length-1);const c=list[card];return shell('Try to remember. Then reveal.','',`<div class="study-card-wrap"><div class="control-line"><span>Card ${card+1} of ${list.length}</span><span>${state.known.length} marked “Got it”</span></div><button class="flashcard" id="flip-card" aria-label="${revealed?'Show question':'Reveal answer'}"><span class="eyebrow">${revealed?'ANSWER':'QUESTION'}</span><span class="study-question">${esc(revealed?c.answer:c.q)}</span><small>${revealed?'Click to return to the question':'Click to reveal the answer'}</small></button><div class="card-actions"><button id="previous-card">← Previous</button><button id="again-card" ${!revealed?'disabled':''}>Practice again</button><button id="known-card" class="primary" ${!revealed?'disabled':''}>Got it ✓</button><button id="next-card">Next →</button></div><p>${source(sections[c.section].page)} · <a href="#/notebook">Create cards from your notes</a></p><div id="card-message" role="status"></div></div>`);}
 function practice(){if(!queue)queue=[...state.assigned];if(qi>=queue.length){const missed=queue.filter(i=>!state.attempts[i]?.correct);return shell('A good place to pause.',`${queue.length-missed.length} of ${queue.length} correct in your latest practice.`, `<div class="panel practice-panel"><h2>${missed.length?'A few ideas to revisit.':'You’ve worked through this set.'}</h2><p>${missed.length?'Review the source, then try those questions again when you are ready.':'Try explaining one idea aloud without looking at the lesson.'}</p>${missed.map(i=>`<p><button data-review="${quiz[i].s}">${sections[quiz[i].s].title} →</button></p>`).join('')}<button class="primary" id="retry-quiz">${missed.length?'Practice missed questions':'Practice the assignment again'}</button><a class="tool-shortcut" href="#/">Back to my learning space</a></div>`);}
 const id=queue[qi],q=quiz[id];return shell('Check your understanding.','',`<div class="panel practice-panel"><div class="control-line"><span>Question ${qi+1} of ${queue.length}</span><span>${sections[q.s].title}</span></div><h2 class="study-question">${q.q}</h2><form id="answer-form"><fieldset ${response!==null?'disabled':''}><legend class="sr-only">Choose an answer</legend>${q.options.map((o,i)=>`<label class="answer-option"><input type="radio" name="answer" value="${i}" required ${response===i?'checked':''}>${o}</label>`).join('')}</fieldset><label class="confidence">How does this feel? <select id="confidence" ${response!==null?'disabled':''}>${['Not sure yet','Somewhat sure','Confident'].map(c=>`<option ${confidence===c?'selected':''}>${c}</option>`).join('')}</select></label>${response===null?'<button class="primary">Check answer</button>':''}</form>${response!==null?`<div class="feedback" role="status"><h3>${response===q.right?'That’s right.':'Let’s look at the idea again.'}</h3><p>${q.why}</p>${source(sections[q.s].page)}<button data-review="${q.s}">Review this concept</button></div><button class="primary" id="next-question">${qi===queue.length-1?'See my review':'Next question'} →</button>`:''}</div>`);}
 function show(){save();render(route);}
 function render(view){
  init();
  document.body.classList.toggle('reading-mode',view==='textbook');
  document.title=`${view==='lesson'?'Polymer lesson':view==='textbook'?'Course reading':view} · ${BRAND.name}`;
  $('#main').innerHTML=({lesson,textbook,notebook,flashcards,recall:practice})[view]();
  const studyCard=view==='flashcards'?$('#flip-card'):view==='recall'?$('.practice-panel'):null;
  if(studyCard){
   const stage=document.createElement('div');
   stage.className=`card-stage ${view==='recall'?'practice-stage':'flashcard-stage'}`;
   studyCard.before(stage);
   stage.append(studyCard);
  }
  bind(view);
 }
 let turning=false;
 function motionAllowed(){return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
 async function turnStudyCard(update,{direction=1,flip=false,focus='#flip-card',message=''}={}){
  if(turning)return;
  const view=route;
  const selector=view==='flashcards'?'#flip-card':'.practice-panel';
  const outgoing=$(selector);
  if(!outgoing)return;
  turning=true;
  const controls=[],regions=[];
  let restoreFocus=false;
  function lock(){
   const region=view==='flashcards'?$('.study-card-wrap'):$('.practice-panel');
   if(!region)return;
   regions.push(region);
   region.setAttribute('aria-busy','true');
   region.querySelectorAll('button,input,select').forEach(el=>{if(!el.disabled){controls.push(el);el.disabled=true;}});
  }
  try{
   lock();
   // Save the action immediately, even if navigation interrupts the animation.
   update();
   save();
   const distance=Math.min(outgoing.clientWidth*.14,90);
   if(motionAllowed()&&outgoing.animate){
    const target=flip?'perspective(1100px) translateX(-8px) rotateY(-85deg)':`perspective(1100px) translateX(${-direction*distance}px) rotate(${-direction*4}deg) rotateY(${-direction*8}deg)`;
    await outgoing.animate([{opacity:1,transform:'none'},{opacity:flip ? .65 : 0,transform:target}],{duration:flip?150:170,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).finished.catch(()=>{});
   }
   if(route!==view||!outgoing.isConnected)return;
   render(view);
   lock();
   const incoming=$(selector);
   if(motionAllowed()&&incoming.animate){
    const start=flip?'perspective(1100px) translateX(8px) rotateY(85deg)':`perspective(1100px) translateX(${direction*distance}px) rotate(${direction*3}deg) rotateY(${direction*6}deg)`;
    await incoming.animate([{opacity:flip ? .65 : 0,transform:start},{opacity:1,transform:'none'}],{duration:210,easing:'cubic-bezier(.16,1,.3,1)'}).finished.catch(()=>{});
   }
   restoreFocus=route===view&&incoming.isConnected;
  }finally{
   controls.forEach(el=>{if(el.isConnected)el.disabled=false;});
   regions.forEach(el=>el.removeAttribute('aria-busy'));
   turning=false;
   if(restoreFocus){
    if(message&&$('#card-message'))$('#card-message').textContent=message;
    const target=$(focus);
    if(target){if(target.matches('h2'))target.tabIndex=-1;target.focus({preventScroll:true});}
   }
  }
 }
 function bind(view){
 document.querySelectorAll('[data-reading]').forEach(button=>button.addEventListener('click',()=>{if(state.readingId===button.dataset.reading)return;state.readingId=button.dataset.reading;show();document.querySelector(`[data-reading="${state.readingId}"]`).focus({preventScroll:true});}));
 if(view==='lesson')bindSettings();
 document.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{index=+b.dataset.section;window.speechSynthesis?.cancel();show();});
 document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;window.speechSynthesis?.cancel();show();});
 $('#previous-section')?.addEventListener('click',()=>{index--;show();});
 $('#complete-section')?.addEventListener('click',()=>{if(!state.completed.includes(index))state.completed.push(index);save();window.speechSynthesis?.cancel();if(index<4){index++;show();}else{location.hash='#/recall';} });
 $('#save-highlight')?.addEventListener('click',()=>{const selection=window.getSelection(),copy=$('#lesson-copy');if(!selection.rangeCount||!copy.contains(selection.anchorNode)||!copy.contains(selection.focusNode)||!selection.toString().trim()){toast('Select a passage in the lesson paragraphs first.');return;}state.notes.push({id:crypto.randomUUID(),section:index,quote:selection.toString().trim(),text:''});save();show();toast('Highlight saved to your notebook.');});
 $('#lesson-note')?.addEventListener('input',e=>{state.drafts[index]=e.target.value;save();});
 $('#save-note')?.addEventListener('click',()=>{const text=$('#lesson-note').value.trim();if(!text){toast('Write a note first.');return;}state.notes.push({id:crypto.randomUUID(),section:index,quote:'',text});delete state.drafts[index];save();$('#lesson-note').value='';toast('Saved to your notebook.');});
 $('#listen')?.addEventListener('click',()=>{if(!('speechSynthesis' in window)){ $('#audio-status').textContent='Read-aloud is unavailable in this browser. You can read the transcript below.';return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(sections[index].title+'. '+sections[index].text+' '+sections[index].detail);u.rate=Number($('#speech-rate').value);u.onend=()=>{if($('#audio-status'))$('#audio-status').textContent='Finished reading.';};u.onerror=()=>{if($('#audio-status'))$('#audio-status').textContent='The voice could not play. Try your system browser or use the transcript.';};speechSynthesis.speak(u);$('#audio-status').textContent='Reading aloud…';});
 $('#stop-audio')?.addEventListener('click',()=>{window.speechSynthesis?.cancel();$('#audio-status').textContent='Reading stopped.';});
 $('#mass')?.addEventListener('input',e=>{const m=Number(e.target.value);$('#dp-result').textContent=m>=28&&m<=10000000?`${m.toLocaleString()} ÷ 28 ≈ ${Math.round(m/28).toLocaleString()} repeat units`:'Enter a molecular weight from 28 to 10,000,000.';});
 $('#grow-chain')?.addEventListener('click',()=>{chain=Math.min(9,chain+(index===2?2:1));show();if(chain===9)toast('Model shows up to nine repeat units. Real polymer chains can be much longer.');});$('#reset-chain')?.addEventListener('click',()=>{chain=3;show();});
 document.querySelectorAll('[data-delete-note]').forEach(b=>b.onclick=()=>{state.notes=state.notes.filter(n=>n.id!==b.dataset.deleteNote);save();show();});
 document.querySelectorAll('[data-edit-note]').forEach(b=>b.onclick=()=>{const n=state.notes.find(n=>n.id===b.dataset.editNote);dialog('Edit your note',`<label for="edit-learning-note">Your note</label><textarea id="edit-learning-note">${esc(n.text)}</textarea><button id="save-edited-note" class="primary">Save</button>`);$('#save-edited-note').onclick=()=>{n.text=$('#edit-learning-note').value.trim();save();$('#info-dialog').close();show();};});
 document.querySelectorAll('[data-note-card]').forEach(b=>b.onclick=()=>{const n=state.notes.find(n=>n.id===b.dataset.noteCard);dialog('Create a recall card',`<form id="new-card"><label class="field-label" for="card-question">Question</label><input id="card-question" type="text" required placeholder="What do you want to remember?"><label class="field-label" for="card-answer">Answer</label><textarea id="card-answer" required>${esc(n.text||n.quote)}</textarea><button class="primary">Save flashcard</button></form>`);$('#new-card').onsubmit=e=>{e.preventDefault();const q=$('#card-question').value.trim(),answer=$('#card-answer').value.trim();if(!q||!answer)return;state.custom.push({id:crypto.randomUUID(),q,answer,section:n.section});save();$('#info-dialog').close();toast('Added to your flashcards.');};});
 $('#export-notes')?.addEventListener('click',()=>download('polymer-notes.md',state.notes.map(n=>`## ${sections[n.section].title} (source p. ${sections[n.section].page})\n${n.quote?'> '+n.quote+'\n':''}${n.text}`).join('\n\n'),'text/markdown'));
 $('#flip-card')?.addEventListener('click',()=>turnStudyCard(()=>{revealed=!revealed;},{flip:true}));
 for(const [id,step] of [['previous-card',-1],['next-card',1]])$('#'+id)?.addEventListener('click',()=>turnStudyCard(()=>{card=(card+step+cards().length)%cards().length;revealed=false;},{direction:step,focus:'#'+id}));
 $('#known-card')?.addEventListener('click',()=>turnStudyCard(()=>{const id=cards()[card].id;if(!state.known.includes(id))state.known.push(id);card=(card+1)%cards().length;revealed=false;}));
 $('#again-card')?.addEventListener('click',()=>turnStudyCard(()=>{const id=cards()[card].id;state.known=state.known.filter(k=>k!==id);revealed=false;},{flip:true,message:'Try recalling this one again. Take your time.'}));
 $('#answer-form')?.addEventListener('submit',e=>{e.preventDefault();response=Number(new FormData(e.target).get('answer'));confidence=$('#confidence').value;const id=queue[qi];state.attempts[id]={correct:response===quiz[id].right,confidence};save();show();$('#next-question').focus({preventScroll:true});});
 $('#next-question')?.addEventListener('click',()=>turnStudyCard(()=>{qi++;response=null;confidence='Not sure yet';},{focus:'.practice-panel h2'}));
 document.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{index=+b.dataset.review;location.hash='#/lesson';});
 $('#retry-quiz')?.addEventListener('click',()=>turnStudyCard(()=>{const missed=queue.filter(i=>!state.attempts[i]?.correct);queue=missed.length?missed:[...state.assigned];qi=0;response=null;},{direction:-1,focus:'.practice-panel h2'}));
 }
 return {handles:r=>['lesson','textbook','notebook','flashcards','recall'].includes(r),render,reset(){state=null;index=0;card=0;queue=null;qi=0;response=null;revealed=false;}};
})();
