/* Builds a smaller standalone copy with only the courses a student chooses.
   The copy never contains progress, custom courses, chats or keys. */
function installCourseDownloads(){
  const make=(tag,parent,label)=>{const e=document.createElement(tag);if(label!==undefined)e.textContent=label;parent.appendChild(e);return e;};
  const catalog=window.STUDYGOAT_CATALOG,encoder=new TextEncoder(),length=value=>encoder.encode(JSON.stringify(value)).length;
  const size=n=>n<1e6?Math.max(1,Math.round(n/1000))+' KB':(n/1e6).toFixed(1)+' MB';
  const GROUPS=['certifications','government','driving'];
  let sizes=null;
  function trackSizes(){
    if(sizes)return sizes;
    sizes=new Map(catalog.tracks.map(t=>[t.id,length(t)]));
    const more=(id,...parts)=>{if(sizes.has(id))sizes.set(id,sizes.get(id)+parts.reduce((n,p)=>n+(p?length(p):0),0));};
    more('technician',catalog.technicianPool,catalog.technicianExplanations);more('faa107',catalog.faaChartFigures);
    return sizes;
  }
  // Classes and shared study tools are part of every copy.
  function build(ids){
    const known=new Set(catalog.tracks.map(t=>t.id)),chosen=new Set(ids.filter(id=>known.has(id)));
    const state=catalog.drivingJurisdictions.some(j=>chosen.has(j.track));
    if(state&&known.has('drivingfoundations'))chosen.add('drivingfoundations');
    return {ids:[...chosen],html:getPristine([...chosen])};
  }
  function save(name,html){
    const url=URL.createObjectURL(new Blob([html],{type:'text/html'})),a=make('a',document.body);
    a.href=url;a.download=name;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function download(name,html){
    if(IN_CLAUDE()){const dl=await claude.use('downloads');if(!dl)throw Error('Downloads are not available here.');await dl.save({filename:name,data:html});}
    else save(name,html);
  }
  // The earlier button only worked inside Claude. Other browsers can save the same file.
  downloadApp=async function(){
    const note=document.getElementById('dlMsg');
    try{await download('StudyGOAT.html',getPristine());note.textContent='Saved StudyGOAT.html. Your progress is not in this file. Download a progress backup too.';}
    catch(e){note.textContent='This browser could not save the file.';}
  };

  const dialog=make('dialog',document.body);dialog.id='downloadChooser';dialog.setAttribute('aria-labelledby','downloadChooserTitle');
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  function open(){
    dialog.replaceChildren();const card=make('div',dialog);card.className='card';
    const title=make('h2',card,'Download a smaller StudyGOAT');title.id='downloadChooserTitle';title.tabIndex=-1;
    make('p',card,'Choose the courses for one HTML file that works offline. Classes, study tools, themes, fonts and menu languages are always included. AI models and system voices are never part of the file.');
    const bytes=trackSizes(),boxes=new Map(),counts=new Map(),groups=make('div',card);
    const summary=document.createElement('p');summary.id='downloadSize';summary.setAttribute('role','status');
    const full=encoder.encode(getPristine()).length,base=full-[...bytes.values()].reduce((a,b)=>a+b,0);
    const picked=()=>[...boxes].filter(([,b])=>b.checked).map(([id])=>id);
    const update=()=>{
      for(const [group,{label,box,ids}] of counts){const on=ids.filter(id=>boxes.get(id).checked).length;box.checked=on===ids.length;box.indeterminate=on>0&&on<ids.length;label.textContent=COURSE_GROUPS[group]+': '+on+' of '+ids.length+' chosen';}
      const ids=picked();
      summary.textContent='Estimated file: about '+size(base+ids.reduce((n,id)=>n+bytes.get(id),0))+'. The full app is about '+size(full)+'.';
    };
    for(const group of GROUPS){
      const ids=catalog.tracks.map(t=>t.id).filter(id=>registryGroup(id)===group&&id!=='drivingfoundations');if(!ids.length)continue;
      const details=make('details',groups),label=make('summary',details),all=make('label',make('div',details));all.className='toggle';
      const box=make('input',all);box.type='checkbox';all.append(' Choose all in this category');
      box.onchange=()=>{for(const id of ids)boxes.get(id).checked=box.checked;update();};
      const list=make('ul',details);list.className='download-list';
      for(const id of ids){const row=make('label',make('li',list));row.className='toggle';const input=make('input',row);input.type='checkbox';input.value=id;row.append(' '+COURSES[id].code+(COURSES[id].name===COURSES[id].code?'':' · '+COURSES[id].name)+' ('+size(bytes.get(id))+')');input.onchange=update;boxes.set(id,input);}
      window.choiceSearch?.addListSearch(list,'li',{label:'Search '+COURSE_GROUPS[group].toLowerCase(),noun:'course',minimum:8,fields:item=>[item.textContent,...courseSearchFields(item.querySelector('input').value)]});
      counts.set(group,{label,box,ids});
    }
    make('p',card,'Choosing any state also adds the national driving foundations.').className='hint';
    card.append(summary);
    const row=make('div',card);row.className='row';
    const go=make('button',row,'Download this copy');go.className='primary';go.type='button';
    const close=make('button',row,'Close');close.type='button';close.onclick=()=>dialog.close();
    const status=make('p',card);status.setAttribute('role','status');status.id='downloadStatus';
    make('p',card,'Your progress is not in this file. Use a progress backup to move it. A smaller copy keeps saved progress for courses it does not include. To change the courses later, open the full app, choose again, and restore the same backup.').className='hint';
    go.onclick=async()=>{
      go.disabled=true;
      try{const made=build(picked());await download('StudyGOAT-selected.html',made.html);status.textContent='Saved StudyGOAT-selected.html with '+made.ids.length+' catalog course'+(made.ids.length===1?'':'s')+', '+size(encoder.encode(made.html).length)+'.';}
      catch(e){status.textContent='This browser could not save the file.';}
      go.disabled=false;
    };
    update();if(!dialog.open)dialog.showModal();title.focus();
  }

  const baseSettings=settings;
  settings=function(){
    baseSettings.apply(this,arguments);const card=settingsCard();if(!card)return;
    const button=make('button',card.querySelector('#settings-storage')||card,'Download only the courses I choose');button.type='button';button.id='openDownloadChooser';
    button.onclick=()=>{closeSettings();open();};
  };
  const baseMenu=menu;
  menu=function(){
    const result=baseMenu.apply(this,arguments);
    if(catalog.partial){const note=document.createElement('p');note.className='hint';note.id='partialCopy';note.textContent='This smaller copy includes '+catalog.tracks.length+' of '+catalog.partial.total+' catalog courses. Saved progress for the others is kept.';document.getElementById('courseCategories')?.before(note);}
    return result;
  };
  window.courseDownloads={open,build,sizes:trackSizes};
  if(screen==='menu')menu();
}
installCourseDownloads();
