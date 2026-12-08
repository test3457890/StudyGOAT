// Documentation counts come from the same catalog as the application.
const fs=require('node:fs');
const path=require('node:path');
const summaries={
 security701:'Selected foundations mapped to all 28 SY0-701 objectives; every objective remains partial',
 faa107:'17-task/176-code ACS inventory with detailed search and historical Figure 59 practice; selected rules, weather and operations',
 capcadet:'Selected lessons in 16 Learn to Lead chapters and seven aerospace foundation banks',
 wfa:'Provider-neutral scene safety, heat/cold, lightning and altitude recognition',
 technician:'All 35 groups have guided lessons; all 409 pool items have explanations, with diagrams and 35-group practice exams',
 arizonadriving:'Selected Arizona signs, signals, yielding and crossings',
 newjerseydriving:'Selected NJ intersections, turns and school-bus situations',
 californiadriving:'Selected California turns, merging and lane changes',
 newyorkdriving:'Selected New York signals and intersection conflicts',
 drivingfoundations:'Shared national safety principles; not state-specific permit prep',
 texasdriving:'Selected Texas signals and school-bus roadway exceptions',
 floridadriving:'Selected Florida signals and school-bus median exceptions',
 alabamadriving:'Selected Alabama roundabouts and right-of-way conflicts',
 alaskadriving:'Selected Alaska uncontrolled intersections and lighting',
 arkansasdriving:'Selected Arkansas signals and railroad-crossing decisions',
 coloradodriving:'Colorado DMV mountain and winter safety guidance',
 connecticutdriving:'Selected Connecticut markings and lane-change observation',
 delawaredriving:'Selected Delaware ordinary signals and directional arrows',
 georgiadriving:'Selected Georgia passing and school-bus layouts',
 hawaiidriving:'Hawaii wet-weather and freeway safety principles',
 idahodriving:'Selected Idaho large-vehicle and animal encounters',
 illinoisdriving:'Selected Illinois school-bus, lane and pedestrian signals',
 indianadriving:'Selected Indiana roundabouts and tractor-trailer space',
 iowadriving:'Iowa rural-road, night and deer safety principles',
 kansasdriving:'Kansas rural-road and work-zone safety principles',
 kentuckydriving:'Selected Kentucky railroad crossings and roundabouts',
 louisianadriving:'Louisiana fog, rain and nighttime observation',
 mainedriving:'Maine fatigue and distraction safety guidance',
 marylanddriving:'Selected Maryland railroad and work-zone decisions'
};
const managed={
 'README.md':['TABLE'],
 'docs/wiki/Roadmap.md':['TABLE'],
 'docs/wiki/Coverage-Checklist.md':['TABLE','DIRECTORY'],
 'docs/wiki/For-Certifications.md':['TABLE'],
 'docs/wiki/Home.md':['SUMMARY'],
 'docs/wiki/Study-Tools.md':['SUMMARY'],
 'docs/Publication Status.md':['SUMMARY']
};
function academicCourses(){
 const html=fs.readFileSync(path.join(__dirname,'../StudyGOAT.html'),'utf8');
 const hacking=fs.readFileSync(path.join(__dirname,'cise320.js'),'utf8');
 const courses=[['cs315','CS 315','Nine core algorithm topics with guided examples, practice and the separate final exam lab'],['cpsc222','CPSC 222','Discrete structures, including eight FSM topics with 16 lessons and 64 original questions'],['cise320','CISE 320','Eleven ethical hacking chapters with 11 lessons and 44 original questions']];
 for(const [id,code] of courses){
  if(id==='cise320'?!hacking.includes('COURSES.cise320='):!new RegExp(`\\b${id}:\\{code:'${code}'`).test(html))throw Error('Academic selector missing: '+id);
 }
 return courses;
}
function counts(data){return {tracks:data.tracks.length,builtIn:data.tracks.length+academicCourses().length,lessons:data.tracks.reduce((n,t)=>n+t.topics.reduce((s,p)=>s+p.lessons.length,0),0),questions:data.tracks.reduce((n,t)=>n+t.topics.reduce((s,p)=>s+p.bank.length,0),0),states:data.drivingJurisdictions.filter(j=>j.track&&j.code!=='US-DC').length,remaining:data.drivingJurisdictions.filter(j=>!j.track&&j.code!=='US-DC').length,dc:!!data.drivingJurisdictions.find(j=>j.code==='US-DC')?.track};}
function summary(data){const c=counts(data);return `Catalog updated ${data.updated||data.checked}. ${c.builtIn} built-in courses: ${academicCourses().length} academic selectors plus ${c.tracks} catalog tracks. The catalog tracks have ${c.lessons} guided lessons and ${c.questions} original questions; these two totals exclude academic modules and the separate NCVEC pool. The November 23 snapshot was 57 sourced tracks, 568 lessons and 1,534 original questions. All 50 states and DC have selected partial courses, and the shared national foundations count once. Full-manual reading checklists and official links are available for all 51 jurisdictions; reading assignments do not increase built-in practice coverage. Technician also has ${data.technicianPool.availableCount} of ${data.technicianPool.expectedCount} public-domain NCVEC pool questions, separate from original StudyGOAT questions. All certification, government and driving tracks remain partial; official completion or licensing requires the issuing provider.`;}
function block(data,kind){
 let body=summary(data);
 if(kind==='TABLE'){
  const academic=academicCourses().map(([,code,description])=>`| ${code} | ${description} |`).join('\n');
  const rows=tracks=>tracks.map(t=>`| ${t.code} | ${t.topics.reduce((n,p)=>n+p.lessons.length,0)} | ${t.topics.reduce((n,p)=>n+p.bank.length,0)} | ${summaries[t.id]||t.coverageSummary||'Selected topics; see in-app Sources & coverage'} |`).join('\n');
  const certifications=data.tracks.filter(t=>!t.jurisdiction&&t.kind!=='government'&&t.id!=='drivingfoundations');
  const government=data.tracks.filter(t=>t.kind==='government');
  const foundations=data.tracks.filter(t=>t.id==='drivingfoundations');
  const driving=data.tracks.filter(t=>t.jurisdiction&&t.id!=='drivingfoundations');
  const directory='[complete state and DC driving directory](https://github.com/test3457890/StudyGOAT/blob/main/docs/wiki/Coverage-Checklist.md#state-by-state-availability)';
  const header='| Track | Lessons | Original questions | Coverage |\n| --- | ---: | ---: | --- |';
  body=`${body}\n\n### Academic courses\n\n| Course | Built-in material |\n| --- | --- |\n${academic}\n\n### Certification and licensing prep\n\n${header}\n${rows(certifications)}\n\n### Government training prep (supplemental)\n\n${header}\n${rows(government)}\n\n### Driving programs\n\n${header}\n${rows(foundations)}\n\n${driving.length} state and DC tracks with ${driving.reduce((n,t)=>n+t.topics.reduce((s,p)=>s+p.lessons.length,0),0)} selected lessons and ${driving.reduce((n,t)=>n+t.topics.reduce((s,p)=>s+p.bank.length,0),0)} original questions. National foundations are counted once. See the ${directory} for every jurisdiction and its partial coverage.`;
 }
 if(kind==='DIRECTORY')body='| Jurisdiction | Lessons | Original questions | Selected coverage |\n| --- | ---: | ---: | --- |\n'+data.drivingJurisdictions.map(j=>{const t=data.tracks.find(t=>t.id===j.track);return `| ${j.name} | ${t?.topics.reduce((n,p)=>n+p.lessons.length,0)||0} | ${t?.topics.reduce((n,p)=>n+p.bank.length,0)||0} | ${t?.coverageSummary||'State-specific course pending'}; shared national foundations also available |`;}).join('\n');
 return `<!-- STUDYGOAT ${kind} START -->\n${body}\n<!-- STUDYGOAT ${kind} END -->`;
}
function generate(data){for(const [path,kinds] of Object.entries(managed)){let text=fs.readFileSync(path,'utf8');for(const kind of kinds){const start=`<!-- STUDYGOAT ${kind} START -->`,end=`<!-- STUDYGOAT ${kind} END -->`;const a=text.indexOf(start),b=text.indexOf(end,a);if(a<0||b<a)throw Error(`Missing documentation markers: ${path} ${kind}`);text=text.slice(0,a)+block(data,kind)+text.slice(b+end.length);}fs.writeFileSync(path,text);}}
module.exports={counts,block,generate,managed};
