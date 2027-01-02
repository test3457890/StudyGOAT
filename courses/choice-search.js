/* Search the options of native dropdowns without replacing their values or handlers. */
function installChoiceSearch(){
  const node=(parent,tag,text)=>{
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    parent.append(el);
    return el;
  };
  const style=node(document.head,'style');
  style.textContent='.choice-search-field{display:grid;gap:8px;min-width:0;max-width:100%}.choice-search-field>label,.choice-search-field select{min-width:0;max-width:100%}.choice-search-open{justify-self:start;padding:3px 0;background:transparent!important;color:var(--blue);font-size:.8rem;margin:3px 0;text-align:left}.choice-search[hidden],.choice-search-open[hidden]{display:none}.choice-search{width:min(620px,calc(100% - 24px));max-height:88dvh;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px;overflow:auto}.choice-search::backdrop{background:#030915c9}.choice-search-results{display:grid;gap:6px;max-height:48dvh;overflow:auto;margin:0;padding:0;list-style:none}.choice-search-results button,#allCourseMatches button{width:100%;text-align:left;overflow-wrap:anywhere}.choice-search-results button[aria-current=true]{outline:2px solid var(--blue);outline-offset:-2px}.course-search-label{max-width:540px}.all-course-results{margin-top:18px}.all-course-results[hidden]{display:none}.all-course-results .menu{grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}';
  const dialog=node(document.body,'dialog');
  style.textContent+=`
    .choice-search-inline{width:min(100%,320px);min-width:0}
    .choice-search-inline .choice-search-results{max-height:15rem;margin-block-start:8px}
    .choice-search-results[hidden],.choice-filter-item[hidden]{display:none}
    .choice-list-search{max-width:540px;margin-block:8px 12px}
    .choice-search-status{margin:0}
    .choice-search-status:not(:empty){margin-block-start:10px}
  `;
  dialog.className='choice-search';
  dialog.setAttribute('aria-labelledby','choiceSearchTitle');
  dialog.addEventListener('click',closeOnBackdrop);
  const head=node(dialog,'div');head.className='settings-head';
  const title=node(head,'h2','Search options');title.id='choiceSearchTitle';
  const close=node(head,'button','Close');close.type='button';close.onclick=()=>dialog.close();
  const input=node(node(dialog,'label','Find an option'),'input');
  input.type='search';input.autocomplete='off';
  const status=node(dialog,'p');status.setAttribute('role','status');
  const results=node(dialog,'ul');results.className='choice-search-results';
  const decorated=new WeakMap();
  const jurisdictionByCourse=new Map((window.STUDYGOAT_CATALOG?.tracks||[]).map(track=>[track.id,track.jurisdiction||'']));
  let active=null;

  function pickOption(select,option){
    if(!select?.isConnected||!Array.from(select.options).includes(option)||option.disabled||option.closest('optgroup')?.disabled)return;
    const changed=select.selectedIndex!==option.index;
    select.selectedIndex=option.index;
    if(changed){
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }
  function matchingOptions(select,query){
    return Array.from(select.options).filter(option=>!option.hidden&&!option.disabled&&
      !option.closest('optgroup')?.disabled&&searchMatches(query,option.label,option.value,
        option.label.replaceAll('*',' star'),option.closest('optgroup')?.label||'',jurisdictionByCourse.get(option.value)||'',...courseSearchFields(option.value)));
  }
  function describeMatches(count,noun){
    return count?count+' '+noun+(count===1?'':'s')+' found.':'No '+noun+'s match your search.';
  }
  function showOptions(list,status,options,pick,noun){
    list.replaceChildren();
    status.textContent=describeMatches(options.length,noun);
    for(const option of options){
      const button=node(node(list,'li'),'button',option.label);
      button.type='button';
      if(option.selected)button.setAttribute('aria-current','true');
      button.onclick=()=>pick(option);
    }
  }
  function render(){
    const select=active?.select;
    if(!select?.isConnected||select.disabled){dialog.close();return;}
    showOptions(results,status,matchingOptions(select,input.value),option=>{
      dialog.close();
      pickOption(select,option);
    },'option');
  }
  input.addEventListener('input',render);
  dialog.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.key==='Escape'){event.preventDefault();dialog.close();return;}
    if(event.target!==input)return;
    if(event.key==='ArrowDown'||event.key==='Enter'){
      event.preventDefault();
      const first=results.querySelector('button');
      if(event.key==='ArrowDown')first?.focus();
      else first?.click();
    }
  });
  dialog.addEventListener('close',()=>{if(!dialog.open)active=null;});

  function labelFor(select){
    if(select.hasAttribute('aria-label'))return select.getAttribute('aria-label');
    const label=select.labels?.[0];
    if(!label)return 'dropdown';
    const copy=label.cloneNode(true);
    copy.querySelectorAll('select').forEach(el=>el.remove());
    return copy.textContent.trim()||'dropdown';
  }
  function searchField(parent,label){
    const input=node(node(parent,'label',label),'input');
    input.type='search';input.autocomplete='off';
    const status=node(parent,'p');status.className='hint choice-search-status';status.setAttribute('role','status');
    return {input,status};
  }
  function addInlineSearch(field,select,label){
    field.classList.add('choice-search-field-inline');
    const panel=node(field,'div');panel.className='choice-search-inline';
    const {input,status}=searchField(panel,label);
    const noun=select.dataset.searchNoun||(select.dataset.inlineSearch?'topic':'option');
    input.placeholder=noun==='course'?'Course name or code':noun==='topic'?'Type a topic name':'Type an option name';
    const list=node(panel,'ul');list.className='choice-search-results';list.hidden=true;
    function refresh(){
      const query=input.value.trim();
      if(!query){list.hidden=true;list.replaceChildren();status.textContent='';return;}
      const matching=matchingOptions(select,query).filter(option=>option.value!=='');
      const lower=query.toLowerCase();
      matching.sort((left,right)=>Number(right.label.toLowerCase()===lower)-Number(left.label.toLowerCase()===lower));
      list.hidden=!matching.length;
      showOptions(list,status,matching,option=>{
        pickOption(select,option);
        input.value='';refresh();
        const next=select.isConnected?select:document.getElementById(select.id);
        next?.focus();
      },noun);
    }
    input.addEventListener('input',refresh);
    input.addEventListener('keydown',event=>{
      if(!input.value.trim()||!['Enter','ArrowDown','Escape'].includes(event.key))return;
      event.preventDefault();event.stopPropagation();
      const first=list.querySelector('button');
      if(event.key==='Escape'){input.value='';refresh();}
      else if(event.key==='Enter')first?.click();
      else first?.focus();
    });
    return {element:panel,refresh};
  }
  function addListSearch(list,selector,{label,noun,fields,onFilter,filterHint='',minimum=2}){
    if(!list)return;
    if(list.querySelectorAll(selector).length<minimum)return;
    const field=document.createElement('div');field.className='choice-list-search';
    const {input,status}=searchField(field,label);
    list.before(field);
    function refresh(){
      const query=input.value.trim();
      let count=0;
      for(const item of list.querySelectorAll(selector)){
        item.classList.add('choice-filter-item');
        item.hidden=!!query&&!searchMatches(query,...fields(item));
        if(!item.hidden)count++;
      }
      status.textContent=query?describeMatches(count,noun)+filterHint:'';
      onFilter?.(query);
    }
    input.addEventListener('input',refresh);
    return {input,refresh};
  }
  function addTopicSearch(list,label){
    addListSearch(list,'.chip[data-id]',{label,noun:'topic',filterHint:' Your topic selections are kept.',fields:item=>{
      const id=item.dataset.id,topic=TOPICS[id];
      return [item.textContent,topic?.name||'',topic?.lec||'',id];
    }});
  }
  function decorate(select){
    if(!select.isConnected||select.multiple||select.size>1||select.closest('.mrow,[data-answer-choice]')||
       select.id==='drivingState')return;
    const show=!select.disabled&&select.options.length>1;
    const inline=select.dataset.inlineSearch||select.options.length>=10;
    const added=decorated.get(select);
    if(added){
      if(show&&inline&&!added.inline){
        if(active?.select===select)dialog.close();
        added.element.remove();
        const label=select.dataset.inlineSearch||'Search '+labelFor(select).toLowerCase();
        const control=addInlineSearch(added.field,select,label);
        decorated.set(select,{...control,field:added.field,inline:true});
        return;
      }
      added.element.hidden=!show;
      if(show)added.refresh?.();
      if(dialog.open&&active?.select===select)render();
      return;
    }
    if(!show)return;
    const label=labelFor(select),wrapper=select.closest('label');
    const anchor=wrapper?.querySelectorAll('select').length===1?wrapper:select;
    const field=document.createElement('div');field.className='choice-search-field';
    const focused=anchor.contains(document.activeElement)?document.activeElement:null;
    anchor.before(field);field.append(anchor);
    focused?.focus({preventScroll:true}); // Moving a menu in the page drops its keyboard focus.
    if(inline){
      const control=addInlineSearch(field,select,select.dataset.inlineSearch||'Search '+label.toLowerCase());
      decorated.set(select,{...control,field,inline:true});
      return;
    }
    const button=node(field,'button','Search options');
    button.type='button';button.className='choice-search-open';
    button.setAttribute('aria-label','Search options for '+label);
    button.setAttribute('aria-haspopup','dialog');
    decorated.set(select,{element:button,field,inline:false});
    button.onclick=()=>{
      active={select};
      title.textContent='Search options for '+label;
      input.value='';
      dialog.showModal();render();input.focus();
    };
  }
  const selector='select';
  document.querySelectorAll(selector).forEach(decorate);
  const observer=new MutationObserver(records=>{
    const selects=new Set();
    for(const record of records){
      const enclosing=record.target.closest?.(selector);
      if(enclosing)selects.add(enclosing);
      if(record.type!=='childList')continue;
      for(const added of record.addedNodes){
        if(added.nodeType!==Node.ELEMENT_NODE)continue;
        if(added.matches(selector))selects.add(added);
        added.querySelectorAll(selector).forEach(select=>selects.add(select));
      }
    }
    selects.forEach(decorate);
    if(dialog.open&&!active?.select.isConnected)dialog.close();
  });
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden']});
  window.choiceSearch={ready:true,addListSearch,addTopicSearch};
}
installChoiceSearch();
