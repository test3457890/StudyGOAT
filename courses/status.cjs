// Documentation counts come from the same catalog as the application.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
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
 'docs/Publication Status.md':['SUMMARY'],
 'docs/wiki/Network-Plus.md':['NETWORK009'],
 'docs/wiki/Cisco-Junior-Cybersecurity-Analyst.md':['CISCOCCST'],
 'docs/wiki/Training-Expansion.md':['TRAINING_EXPANSION'],
 'docs/wiki/DoD-CUI-Training-Prep.md':['DODCUI'],
 'docs/wiki/DoD-Cyber-Awareness-Prep.md':['DODCYBER'],
 'docs/wiki/Cyber-Supply-Chain-Risk-Prep.md':['SUPPLYCHAIN']
};
function academicCourses(){
 const html=fs.readFileSync(path.join(__dirname,'../StudyGOAT.html'),'utf8');
 const hacking=fs.readFileSync(path.join(__dirname,'cise320.js'),'utf8');
 const courses=[['cs315','CS 315','Nine core algorithm topics with guided examples, practice and the separate final exam lab'],['cpsc222','CPSC 222','Discrete structures, including eight FSM topics with 16 lessons and 64 original questions'],['cise320','CISE 320','Eleven ethical hacking chapters with 11 lessons, 11 tabletop labs and 44 original questions']];
 for(const [id,code] of courses){
  if(id==='cise320'?!hacking.includes('COURSES.cise320='):!new RegExp(`\\b${id}:\\{code:'${code}'`).test(html))throw Error('Academic selector missing: '+id);
 }
 return courses;
}
function totals(track){
 return track.topics.reduce((result,topic)=>{
  result.lessons+=topic.lessons.length;
  result.questions+=topic.bank.length;
  return result;
 },{lessons:0,questions:0});
}
function counts(data){
 const academic=academicCourses().length;
 const {lessons,questions}=totals({topics:data.tracks.flatMap(track=>track.topics)});
 return {
  builtIn:data.tracks.length+academic,
  academic,
  tracks:data.tracks.length,
  lessons,
  questions,
  technicianPool:data.technicianPool.questions.length
 };
}
function number(value){return value.toLocaleString('en-US');}
function summary(data){
 const c=counts(data);
 const jurisdictions=data.drivingJurisdictions.filter(j=>j.track);
 const states=jurisdictions.filter(j=>j.code!=='US-DC').length;
 const dc=jurisdictions.some(j=>j.code==='US-DC');
 return `Catalog updated ${data.updated||data.checked}. ${c.builtIn} built-in courses: ${c.academic} academic selectors plus ${c.tracks} catalog tracks. The catalog tracks have ${number(c.lessons)} guided lessons and ${number(c.questions)} original questions. These two totals exclude academic modules and the separate NCVEC pool. Partial driving tracks cover ${states} states${dc?' and DC':''}, with shared national foundations counted once. Full-manual reading checklists are listed in the driving directory. Technician includes ${number(c.technicianPool)} public-domain NCVEC questions in a separate pool. Certification, government and driving materials have partial instructional coverage. Official credit or licensing comes from the issuing provider.`;
}
function courseBlock(track){
 const {lessons,questions}=totals(track);
 const summary=`Coverage: ${track.status}. ${lessons} guided lessons and ${questions} original questions. ${track.notice}`;
 const gaps=track.gaps.map(gap=>'- '+gap).join('\n');
 if(track.id!=='network009')return [summary,gaps].join('\n\n');
 const domains=track.domainWeights.map(domain=>`- ${domain.name} (${domain.percent}%)`).join('\n');
 const rows=track.topics.map(topic=>`| ${topic.objectives[0]} | ${topic.lessons.map(lesson=>lesson.t).join(', ')} | ${topic.bank.map(item=>item.id.split('_').at(-1)).join(', ')} | ${topic.remainingCoverage} |`);
 const matrix=['| Objective | Worked lesson in StudyGOAT | Practice item suffixes | Remaining coverage (partial) |','| --- | --- | --- | --- |',...rows].join('\n');
 return [summary,'### Exam domain weights',domains,'### Objective coverage matrix',
  'Each row maps an official objective number to an in-app lesson title and the suffixes of its question IDs. For example, objective 1.1 item 02 has ID `network009_1_1_02`. All rows are partial.',matrix,'### Course-wide gaps',gaps].join('\n\n');
}
function expansionBlock(data){
 const collections=new Map();
 for(const track of data.tracks.filter(track=>track.collection)){
  const {lessons,questions}=totals(track);
  const source=data.sources[track.topics[0].refs[0].source];
  const retired=data.sources[track.retiredSource];
  const extraSources=track.topics[0].refs.slice(1).map(ref=>data.sources[ref.source]);
  const links=retired
   ? [`[FEMA retirement notice](${retired.url})`, `[${source.publisher} ${source.title}](${source.url})`]
   : [`[${source.publisher} – ${track.providerTitle}](${source.url})`, ...extraSources.map(ref=>`[${ref.title}](${ref.url})`)];
  const skills=track.topics.map(topic=>topic.name).join(' and ');
  const row=`| ${track.code} | ${lessons} | ${questions} | ${links.join(' · ')} | ${skills} |`;
  if(!collections.has(track.collection))collections.set(track.collection,[]);
  collections.get(track.collection).push(row);
 }
 const header='| StudyGOAT module | Lessons | Questions | Source | Selected practice |\n| --- | ---: | ---: | --- | --- |';
 return [...collections].map(([name,rows])=>`## ${name}\n\n${header}\n${rows.join('\n')}`).join('\n\n');
}
function block(data,kind,filename){
 let body=summary(data);
 const course=data.tracks.find(track=>track.id.toUpperCase()===kind);
 if(course)body=courseBlock(course);
 if(kind==='TRAINING_EXPANSION')body=expansionBlock(data);
 if(kind==='TABLE'){
  const academic=academicCourses().map(([,code,description])=>`| ${code} | ${description} |`).join('\n');
  const rows=tracks=>tracks.map(t=>`| ${t.code} | ${totals(t).lessons} | ${totals(t).questions} | ${summaries[t.id]||t.coverageSummary||'Selected topics; see in-app Sources & coverage'} |`).join('\n');
  const certifications=data.tracks.filter(t=>!t.jurisdiction&&t.kind!=='government'&&t.id!=='drivingfoundations');
  const government=data.tracks.filter(t=>t.kind==='government');
  const foundations=data.tracks.filter(t=>t.id==='drivingfoundations');
  const driving=data.tracks.filter(t=>t.jurisdiction&&t.id!=='drivingfoundations');
  const directory=filename==='README.md'
   ?'[complete state and DC driving directory](docs/wiki/Coverage-Checklist.md#state-by-state-availability)'
   :'[complete state and DC driving directory](Coverage-Checklist.md#state-by-state-availability)';
  const header='| Track | Lessons | Original questions | Coverage |\n| --- | ---: | ---: | --- |';
  body=`${body}\n\n### Academic courses\n\n| Course | Built-in material |\n| --- | --- |\n${academic}\n\n### Certification and licensing prep\n\n${header}\n${rows(certifications)}\n\n### Government training prep (supplemental)\n\n${header}\n${rows(government)}\n\n### Driving programs\n\n${header}\n${rows(foundations)}\n\n${driving.length} state and DC tracks with ${driving.reduce((n,t)=>n+t.topics.reduce((s,p)=>s+p.lessons.length,0),0)} selected lessons and ${driving.reduce((n,t)=>n+t.topics.reduce((s,p)=>s+p.bank.length,0),0)} original questions. National foundations are counted once. See the ${directory} for every jurisdiction and its partial coverage.`;
 }
 if(kind==='DIRECTORY')body='| Jurisdiction | Lessons | Original questions | Selected coverage |\n| --- | ---: | ---: | --- |\n'+data.drivingJurisdictions.map(j=>{const t=data.tracks.find(t=>t.id===j.track);return `| ${j.name} | ${t?.topics.reduce((n,p)=>n+p.lessons.length,0)||0} | ${t?.topics.reduce((n,p)=>n+p.bank.length,0)||0} | ${t?.coverageSummary||'State-specific course pending'}; shared national foundations also available |`;}).join('\n');
 return `<!-- STUDYGOAT ${kind} START -->\n${body}\n<!-- STUDYGOAT ${kind} END -->`;
}
function updateDocuments(data,write){
 for(const [filename,kinds] of Object.entries(managed)){
  const absolute=path.join(root,filename);
  const original=fs.readFileSync(absolute,'utf8').replaceAll('\r\n','\n');
  let text=original;
  for(const kind of kinds){
   const start=`<!-- STUDYGOAT ${kind} START -->`;
   const end=`<!-- STUDYGOAT ${kind} END -->`;
   const a=text.indexOf(start);
   const b=text.indexOf(end,a);
   if(a<0||b<a||text.lastIndexOf(start)!==a||text.lastIndexOf(end)!==b)throw Error(`Expected one block in ${filename} for ${kind}`);
   const expected=block(data,kind,filename);
   if(!write&&text.slice(a,b+end.length)!==expected)throw Error(`Stale catalog documentation in ${filename} (${kind}). Run npm run catalog:build.`);
   text=text.slice(0,a)+expected+text.slice(b+end.length);
  }
  if(write&&text!==original)fs.writeFileSync(absolute,text);
 }
}
function generate(data){updateDocuments(data,true);}
function check(data){updateDocuments(data,false);}
if(require.main===module){
 const data=JSON.parse(fs.readFileSync(path.join(root,'courses/catalog.json'),'utf8'));
 const command=process.argv[2];
 if(command==='--check'){
  check(data);
  console.log('PASS: catalog documentation matches source');
 }else if(command===undefined){
  console.log(JSON.stringify(counts(data),null,2));
 }else{
  console.error('Usage: node courses/status.cjs [--check]');
  process.exitCode=1;
 }
}
module.exports={counts,generate,check,managed};
