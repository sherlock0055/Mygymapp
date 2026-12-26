const DATA_URL='https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.2.0/data/exercises.json';
const VIDEO_BASE='https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.2.0/';
const DB_KEY='repvault-private-v1';
const $=id=>document.getElementById(id);
const machines=[
{name:'Treadmill',purpose:'Walking and running cardio',setup:['Stand on the side rails before starting.','Attach the safety clip if available.','Start at a comfortable walking speed, then step onto the belt.'],form:['Look forward; keep shoulders relaxed.','Use a natural stride and avoid holding the rails unless needed for balance.','Reduce speed gradually before stepping off.'],safety:'Stop if you feel chest pain, dizziness or unusual breathlessness. Use a speed and incline you can control.'},
{name:'Lat pulldown',purpose:'Back and arm pulling strength',setup:['Set the thigh pad snugly over your thighs.','Choose a light starting weight.','Grip the bar slightly wider than shoulder width.'],form:['Sit tall with ribs stacked over hips.','Pull the bar toward the upper chest without leaning far back.','Return slowly until arms are extended; do not let the weight stack slam.'],safety:'Avoid pulling behind the neck. Stop if you feel sharp shoulder or neck pain.'},
{name:'Chest press',purpose:'Chest, shoulders and triceps',setup:['Adjust the seat so handles align around mid-chest.','Keep feet flat and back supported.','Choose a light load and test the range.'],form:['Keep wrists straight and shoulder blades comfortably supported.','Press forward without locking elbows aggressively.','Return slowly; keep control throughout.'],safety:'Do not force a deep stretch. Adjust seat and range if shoulders pinch.'},
{name:'Pec deck / butterfly',purpose:'Chest isolation',setup:['Adjust seat so elbows or handles align around chest height.','Keep back against pad.','Start with a light weight.'],form:['Keep a soft bend in elbows.','Bring arms together smoothly without banging the pads.','Open only as far as comfortable, then repeat.'],safety:'Avoid excessive shoulder stretch. Use controlled motion, not momentum.'},
{name:'Seated cable row',purpose:'Mid-back and arm pulling strength',setup:['Sit with knees slightly bent and feet on footplates.','Use a neutral grip if available.','Sit upright before starting.'],form:['Pull handle toward lower ribs.','Move elbows back while keeping torso steady.','Extend arms slowly without rounding aggressively.'],safety:'Avoid rocking the torso to move the weight. Reduce load if you cannot control it.'},
{name:'Leg press',purpose:'Quadriceps, glutes and legs',setup:['Set seat so hips and knees feel comfortable at the bottom.','Place feet about shoulder-width on the platform.','Unlock safety handles only when ready.'],form:['Lower the platform slowly within a comfortable range.','Keep knees tracking in line with toes.','Press through the whole foot without snapping knees straight.'],safety:'Do not let lower back or hips curl off the pad. Never force a deep range.'},
{name:'Leg extension',purpose:'Quadriceps',setup:['Align knee joint with machine pivot.','Set shin pad just above ankles.','Adjust backrest for support.'],form:['Extend knees smoothly.','Pause briefly without forcefully locking out.','Lower slowly to the start position.'],safety:'Use a light load and pain-free range, especially if knees are sensitive.'},
{name:'Seated leg curl',purpose:'Hamstrings',setup:['Align knee with machine pivot.','Position ankle pad just above heel.','Secure thigh restraint comfortably.'],form:['Curl heels down and back smoothly.','Pause briefly while keeping hips down.','Return slowly without letting stack slam.'],safety:'Avoid jerking or lifting hips. Reduce load if knee discomfort occurs.'},
{name:'Shoulder press',purpose:'Shoulders and triceps',setup:['Adjust seat so handles start around shoulder height.','Keep back supported and feet flat.','Use a manageable starting load.'],form:['Press upward in a comfortable path.','Keep ribs down and avoid excessive back arch.','Lower slowly to start without forcing deep shoulder extension.'],safety:'Do not push through shoulder pain; adjust grip, seat or range.'},
{name:'Cable triceps pushdown',purpose:'Triceps',setup:['Attach rope or straight bar to high pulley.','Stand close with elbows near sides.','Choose a light weight.'],form:['Keep upper arms mostly still.','Extend elbows down smoothly.','Return under control without letting elbows drift forward excessively.'],safety:'Avoid swinging or leaning bodyweight onto the cable.'},
{name:'Dumbbell bench press',purpose:'Chest, shoulders and triceps',setup:['Sit with dumbbells on thighs, then lie back carefully.','Plant feet and keep wrists stacked over elbows.','Start with light dumbbells.'],form:['Lower dumbbells beside chest with control.','Press up smoothly without clashing weights.','Keep shoulder position comfortable.'],safety:'Use a spotter for heavy sets and do not attempt loads you cannot safely return.'},
{name:'Dumbbell biceps curl',purpose:'Biceps',setup:['Stand tall with a dumbbell in each hand.','Keep elbows near sides and wrists neutral.','Choose a load that allows strict reps.'],form:['Curl without swinging torso.','Keep elbows mostly fixed.','Lower slowly to full comfortable extension.'],safety:'Stop swinging; reduce weight if you need momentum.'}
];
let exercises=[], logs=[], favourites=[], currentExercise=null, deferredInstall=null;
function loadState(){try{const x=JSON.parse(localStorage.getItem(DB_KEY)||'{}');logs=Array.isArray(x.logs)?x.logs:[];favourites=Array.isArray(x.favourites)?x.favourites:[]}catch{logs=[];favourites=[]}}
function saveState(){localStorage.setItem(DB_KEY,JSON.stringify({logs,favourites,updatedAt:new Date().toISOString()}))}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1900)}
function dateLocal(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function weekStart(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.toISOString().slice(0,10)}
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===name));document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>showView(b.dataset.goto));if(name==='home')renderHome();if(name==='history')renderHistory();if(name==='workout')renderWorkoutRecent()}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
document.querySelectorAll('[data-goto]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.goto)));
function videoUrl(e){return e?.video?.path?new URL(e.video.path,VIDEO_BASE).href:''}
function renderMachines(){$('machineList').innerHTML=machines.map((m,i)=>`<article class="machine"><div class="eyebrow">MACHINE ${String(i+1).padStart(2,'0')}</div><h3>${esc(m.name)}</h3><p>${esc(m.purpose)}</p><b class="tiny">SETUP</b><ol class="steps">${m.setup.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><b class="tiny">FORM</b><ol class="steps">${m.form.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><b class="tiny">SAFETY</b><p>${esc(m.safety)}</p></article>`).join('')}
function renderLibrary(){
 const q=$('exerciseSearch').value.toLowerCase().trim(),m=$('muscleFilter').value;
 const list=exercises.filter(e=>(!q||[e.name,e.primaryMuscle,...(e.secondaryMuscles||[]),...(e.equipment||[])].join(' ').toLowerCase().includes(q))&&(!m||e.primaryMuscle===m));
 $('libraryCount').textContent=`${list.length} / ${exercises.length}`;
 $('exerciseList').innerHTML=list.slice(0,220).map(e=>`<article class="exercise"><div class="exercise-top"><span class="tag">${esc(e.level||'Level n/a')}</span><button class="pillbtn" data-fav="${esc(e.id)}">${favourites.includes(e.id)?'♥':'♡'}</button></div><h3>${esc(e.name)}</h3><div class="desc">${esc(e.primaryMuscle||'General')} · ${esc((e.equipment||[]).join(', ')||'Equipment n/a')}</div><div class="exercise-actions"><button class="btn" data-info="${esc(e.id)}">Details & video</button><button class="btn primary" data-log="${esc(e.name)}">Log</button></div></article>`).join('')||'<div class="empty">No matching exercises found.</div>';
 $('exerciseList').querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>openExercise(b.dataset.info));
 $('exerciseList').querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>toggleFav(b.dataset.fav));
 $('exerciseList').querySelectorAll('[data-log]').forEach(b=>b.onclick=()=>{$('logExercise').value=b.dataset.log;showView('workout')});
}
function toggleFav(id){favourites=favourites.includes(id)?favourites.filter(x=>x!==id):[...favourites,id];saveState();renderLibrary();renderHome();toast('Favourites updated')}
function openExercise(id){
 const e=exercises.find(x=>x.id===id);if(!e)return;currentExercise=e;$('modalName').textContent=e.name;
 const v=$('exerciseVideo');v.pause();v.src=videoUrl(e);v.load();
 const details=[['Muscle',e.primaryMuscle],['Equipment',(e.equipment||[]).join(', ')],['Difficulty',e.level],['Region',e.region],['Secondary muscles',(e.secondaryMuscles||[]).join(', ')],['Video duration',e.video?.durationSec?e.video.durationSec+' sec':'—']];
 $('exerciseDetails').innerHTML=details.map(([k,val])=>`<div class="detail"><b>${esc(k)}</b>${esc(val||'—')}</div>`).join('');
 $('exerciseInstructions').innerHTML=(e.instructions||[]).map(x=>`<li>${esc(x)}</li>`).join('')||'<li>No instructions supplied by dataset.</li>';
 $('exerciseCues').innerHTML=(e.cues||[]).map(x=>`<li>${esc(x)}</li>`).join('')||'<li>No cues supplied by dataset.</li>';
 $('favouriteExercise').textContent=favourites.includes(id)?'♥ Saved':'♡ Save favourite';
 $('exerciseModal').showModal();
}
$('closeModal').onclick=()=>{$('exerciseVideo').pause();$('exerciseModal').close()};
$('exerciseModal').addEventListener('close',()=>{$('exerciseVideo').pause();$('exerciseVideo').removeAttribute('src');$('exerciseVideo').load()});
$('favouriteExercise').onclick=()=>{if(!currentExercise)return;toggleFav(currentExercise.id);$('favouriteExercise').textContent=favourites.includes(currentExercise.id)?'♥ Saved':'♡ Save favourite'};
$('useInLog').onclick=()=>{if(currentExercise)$('logExercise').value=currentExercise.name;$('exerciseVideo').pause();$('exerciseModal').close();showView('workout')};
$('exerciseSearch').addEventListener('input',renderLibrary);$('muscleFilter').addEventListener('change',renderLibrary);
function renderHome(){
 const today=dateLocal(),start=weekStart(),week=logs.filter(x=>x.date>=start);
 $('todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
 $('todayWorkouts').textContent=logs.filter(x=>x.date===today).length;
 $('weekCount').textContent=new Set(week.map(x=>x.date)).size;
 $('weekSets').textContent=week.reduce((s,x)=>s+x.sets,0);
 $('totalSets').textContent=logs.reduce((s,x)=>s+x.sets,0);
 $('favCount').textContent=favourites.length;
 $('recent').innerHTML=logs.length?logs.slice(-4).reverse().map(logHtml).join(''):'<div class="empty">No workouts logged yet. Your first entry starts your history.</div>';
}
function logHtml(x){return `<div class="logrow"><div><b>${esc(x.exercise)}</b><div class="tiny">${esc(x.date)} · ${x.sets} sets × ${x.reps} reps · ${x.weight||0} kg</div>${x.notes?`<div class="tiny">${esc(x.notes)}</div>`:''}</div><button class="pillbtn" data-delete="${esc(x.id)}">✕</button></div>`}
function renderWorkoutRecent(){$('workoutRecent').innerHTML=logs.length?logs.slice(-5).reverse().map(logHtml).join(''):'<div class="empty">Your saved workout entries will appear here.</div>';bindDelete()}
function bindDelete(){document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Delete this workout entry?')){logs=logs.filter(x=>x.id!==b.dataset.delete);saveState();renderHome();renderWorkoutRecent();renderHistory()}})}
$('saveLog').onclick=()=>{
 const exercise=$('logExercise').value.trim(),sets=Number($('logSets').value),reps=Number($('logReps').value),weight=Number($('logWeight').value||0);
 if(!exercise||!sets||!reps||sets<1||reps<1){toast('Enter exercise, sets and reps');return}
 logs.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),exercise,date:$('logDate').value||dateLocal(),equipment:$('logEquipment').value.trim(),sets,reps,weight,rest:Number($('logRest').value||0),notes:$('logNotes').value.trim()});
 saveState();$('logNotes').value='';$('logWeight').value='';renderHome();renderWorkoutRecent();renderHistory();toast('Workout entry saved on this device');
};
function renderHistory(){
 $('histEntries').textContent=logs.length;$('histSets').textContent=logs.reduce((s,x)=>s+x.sets,0);$('histReps').textContent=logs.reduce((s,x)=>s+x.sets*x.reps,0);
 $('historyList').innerHTML=logs.length?[...logs].reverse().map(logHtml).join(''):'<div class="empty">No workout history yet.</div>';bindDelete();
}
function download(name,content,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('backup').onclick=()=>download('repvault-private-backup.json',JSON.stringify({version:1,logs,favourites,exportedAt:new Date().toISOString()},null,2),'application/json');
$('restoreBtn').onclick=()=>$('restoreFile').click();
$('restoreFile').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!Array.isArray(x.logs)||!Array.isArray(x.favourites))throw Error('Invalid backup format');if(!confirm('Replace current local logs and favourites with this backup?'))return;logs=x.logs;favourites=x.favourites;saveState();renderHome();renderHistory();renderWorkoutRecent();renderLibrary();toast('Backup restored')}catch(e){alert('Could not restore: '+e.message)}ev.target.value=''};
$('historyCsv').onclick=()=>{const cols=['date','exercise','sets','reps','weight','equipment','rest','notes'];const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';download('repvault-workout-history.csv',[cols.join(','),...logs.map(x=>cols.map(c=>q(x[c])).join(','))].join('\r\n'),'text/csv')};
async function loadExercises(){
 try{
  const r=await fetch(DATA_URL);if(!r.ok)throw Error('HTTP '+r.status);exercises=await r.json();
  const muscles=[...new Set(exercises.map(e=>e.primaryMuscle).filter(Boolean))].sort();muscles.forEach(m=>{const o=document.createElement('option');o.value=m;o.textContent=m;$('muscleFilter').append(o)});
  exercises.forEach(e=>{const o=document.createElement('option');o.value=e.name;$('exerciseNames').append(o)});
  renderLibrary();
 }catch(err){$('libraryCount').textContent='Offline / unavailable';$('exerciseList').innerHTML='<div class="empty">The online exercise catalogue could not load. Your workout log and machine guide still work. Connect to the internet and refresh to load exercise videos.</div>'}
}
$('logDate').value=dateLocal();loadState();renderMachines();renderHome();renderWorkoutRecent();renderHistory();loadExercises();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').hidden=false});
$('installBtn').onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installBtn').hidden=true};
$('dismissHint').onclick=()=>$('installHint').remove();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
