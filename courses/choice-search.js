/* Search the options of native dropdowns without replacing their values or handlers. */
function installChoiceSearch(){
  const node=(parent,tag,text)=>{
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    parent.append(el);
    return el;
  };
  const style=node(document.head,'style');
  style.textContent='.choice-search-field{display:grid;gap:8px;min-width:0;max-width:100%}.choice-search-field>label,.choice-search-field select{min-width:0;max-width:100%}.choice-search-open{justify-self:start;padding:3px 0;background:transparent!important;color:var(--blue);font-size:.8rem;margin:3px 0;text-align:left}.choice-search[hidden],.choice-search-open[hidden]{display:none}.choice-search{width:min(620px,calc(100% - 24px));max-height:88dvh;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px;overflow:auto}.choice-search::backdrop{background:#030915c9}.choice-search input,#allCourseSearch{display:block;box-sizing:border-box;width:100%;max-width:100%;margin-top:6px}.choice-search-results{display:grid;gap:6px;max-height:48dvh;overflow:auto;margin:0;padding:0;list-style:none}.choice-search-results button,#allCourseMatches button{width:100%;text-align:left;overflow-wrap:anywhere}.choice-search-results button[aria-current=true]{outline:2px solid var(--blue);outline-offset:-2px}.course-search-label{display:block;max-width:540px}.all-course-results{margin-top:18px}.all-course-results[hidden]{display:none}.all-course-results .menu{grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}';
  const dialog=node(document.body,'dialog');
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

  function choose(option){
    const select=active?.select;
    if(!select?.isConnected||!Array.from(select.options).includes(option)||option.disabled||option.closest('optgroup')?.disabled)return;
    const changed=select.selectedIndex!==option.index;
    select.selectedIndex=option.index;
    dialog.close();
    if(changed){
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }
  function render(){
    const select=active?.select;
    if(!select?.isConnected||select.disabled){dialog.close();return;}
    const matching=Array.from(select.options).filter(option=>!option.hidden&&!option.disabled&&
      !option.closest('optgroup')?.disabled&&searchMatches(input.value,option.label,option.value,
        option.closest('optgroup')?.label||'',jurisdictionByCourse.get(option.value)||''));
    results.replaceChildren();
    status.textContent=matching.length?matching.length+' '+(matching.length===1?'option':'options')+' found.':'No options match your search.';
    for(const option of matching){
      const button=node(node(results,'li'),'button',option.label);
      button.type='button';
      if(option.selected)button.setAttribute('aria-current','true');
      button.onclick=()=>choose(option);
    }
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
  function decorate(select){
    if(!select.isConnected||select.multiple||select.size>1||select.closest('.mrow,[data-answer-choice]')||
       select.id==='drivingState')return;
    const show=!select.disabled&&select.options.length>1;
    const added=decorated.get(select);
    if(added){
      added.hidden=!show;
      if(dialog.open&&active?.select===select)render();
      return;
    }
    if(!show)return;
    const label=labelFor(select),wrapper=select.closest('label');
    const anchor=wrapper?.querySelectorAll('select').length===1?wrapper:select;
    const field=document.createElement('div');field.className='choice-search-field';
    anchor.before(field);field.append(anchor);
    const button=node(field,'button','Search options');
    button.type='button';button.className='choice-search-open';
    button.setAttribute('aria-label','Search options for '+label);
    button.setAttribute('aria-haspopup','dialog');
    decorated.set(select,button);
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
  window.choiceSearch={ready:true};
}
installChoiceSearch();
