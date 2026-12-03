/* Clickable course videos and YouTube searches in saved and new tutor replies. */
function installTutorVideoLinks(){
  const canonical='https://www.youtube.com';
  const hosts=new Set(['youtube.com','www.youtube.com','m.youtube.com','youtu.be']);
  const videoId=/^[A-Za-z0-9_-]{11}$/;
  const linkKey=url=>url.startsWith(canonical+'/watch?')?url.split('&t=')[0]:url;
  const searchURL=term=>canonical+'/results?'+new URLSearchParams({search_query:term});
  const words=text=>String(text||'').normalize('NFKD').replace(/\p{M}/gu,'')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const includesPhrase=(text,phrase)=>{
    const key=words(phrase);
    return key.length>=4&&(' '+words(text)+' ').includes(' '+key+' ');
  };
  const requestsVideos=text=>/\b(?:youtube|videos?|vidoes?)\b/i.test(text)&&
    /\b(?:youtube|find|recommend|suggest|search|send|link|links|share|show|watch|need|want|any|where|please|tutorials?)\b/i.test(text);

  function youtubeURL(value){
    try{
      const url=new URL(value);
      if(url.protocol!=='https:'||!hosts.has(url.hostname)||url.username||url.password||url.port)return '';
      const parts=url.pathname.split('/').filter(Boolean);
      const id=url.hostname==='youtu.be'&&parts.length===1?parts[0]:
        url.pathname==='/watch'?url.searchParams.get('v'):
        parts.length===2&&['shorts','live','embed'].includes(parts[0])?parts[1]:'';
      if(id&&videoId.test(id)){
        const video=new URL('/watch',canonical);
        video.searchParams.set('v',id);
        const time=url.searchParams.get('t');
        if(time&&/^(?:\d+|\d+h(?:\d+m)?(?:\d+s)?|\d+m(?:\d+s)?|\d+s)$/.test(time))video.searchParams.set('t',time);
        return video.href;
      }
      if(url.hostname==='youtu.be')return '';
      const query=url.searchParams.get('search_query');
      if(url.pathname==='/results'&&query)return searchURL(query.slice(0,200));
      const list=url.searchParams.get('list');
      if(url.pathname==='/playlist'&&list&&/^[A-Za-z0-9_-]{5,100}$/.test(list)){
        return canonical+'/playlist?'+new URLSearchParams({list});
      }
    }catch(e){}
    return '';
  }
  function anchor(label,href){
    const link=document.createElement('a');
    link.textContent=label;link.href=href;link.target='_blank';link.rel='noopener noreferrer';
    return link;
  }
  function linkReplyURLs(reply){
    const walker=document.createTreeWalker(reply,NodeFilter.SHOW_TEXT,{
      acceptNode(node){return node.parentElement.closest('a,code,pre')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}
    });
    const nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    const used=new Set();
    for(const node of nodes){
      const text=node.data;
      const matches=text.matchAll(/\[([^\]\r\n]+)\]\(([^\s)]+)\)|(https:\/\/[^\s<>\])"'\u0000]+)/g);
      let start=0;
      const fragment=document.createDocumentFragment();
      for(const match of matches){
        const raw=match[2]||match[3],candidate=match[3]?raw.replace(/[.,!?;:]+$/,''):raw;
        const url=youtubeURL(candidate);
        if(!url)continue;
        fragment.append(text.slice(start,match.index),anchor(match[1]||candidate,url));
        if(match[3])fragment.append(raw.slice(candidate.length));
        used.add(linkKey(url));
        start=match.index+match[0].length;
      }
      if(start){fragment.append(text.slice(start));node.replaceWith(fragment);}
    }
    return used;
  }
  function suggestedTerms(reply,text){
    const suggestions=[];
    for(const row of reply.querySelectorAll('li')){
      if(row.querySelector('a'))continue;
      const name=row.querySelector('b')?.textContent||row.textContent.split(/\s*\(|\s*:\s+/)[0];
      const term=name.trim();
      if(term.length>=5&&term.length<=100&&!/(?:https?:|www\.)/i.test(term))suggestions.push(term);
    }
    if(!suggestions.length){
      const plain=String(text).replace(/```[\s\S]*?(?:```|$)/g,'');
      for(const line of plain.split('\n')){
        const item=line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.+)/)?.[1];
        const term=item?.match(/^\*\*([^*]+)\*\*/)?.[1]||item?.split(/\s*\(|\s*:\s+/)[0].trim();
        if(term&&term.length>=5&&term.length<=100&&!/(?:https?:|www\.)/i.test(term))suggestions.push(term);
      }
    }
    return [...new Set(suggestions)].slice(0,3);
  }
  function appendList(section,title,links){
    if(!links.length)return;
    const heading=document.createElement('p'),list=document.createElement('ul');
    const label=document.createElement('b');label.textContent=title;heading.append(label);section.append(heading,list);
    for(const [name,url] of links){
      const item=document.createElement('li');item.append(anchor(name,url));list.append(item);
    }
  }
  function decorate(reply,chat,history,text){
    const used=linkReplyURLs(reply);
    const request=history.findLast(turn=>turn.role==='user')?.content||'';
    if(!requestsVideos(request)&&!(!request&&/\b(?:video search terms|youtube search phrases)\b/i.test(text)))return;

    const ids=Object.keys(TOPICS).filter(id=>TOPICS[id].course===chat.course);
    const course=COURSES[chat.course];
    if(!course)return;
    const names=ids.flatMap(id=>[...new Set([TOPICS[id].name,TOPICS[id].short,...(LESSONS[id]||[]).map(lesson=>lesson.t)])]
      .filter(Boolean).map(name=>({id,name}))).sort((a,b)=>words(b.name).length-words(a.name).length);
    const matchTopic=text=>names.find(entry=>includesPhrase(text,entry.name));
    const recent=history.slice(-5,-1).map(turn=>turn.content.slice(0,300)).join(' ');
    const focus=matchTopic(request)||matchTopic(reply.textContent)||matchTopic(recent);
    const topic=focus?.id||(ids.includes(chat.topic)?chat.topic:null);
    const direct=[];
    for(const [name,raw] of topic?VIDS[topic]||[]:[]){
      const url=youtubeURL(raw);
      const isLesson=focus&&focus.name!==TOPICS[topic].name&&focus.name!==TOPICS[topic].short;
      if(!url||used.has(linkKey(url))||isLesson&&!includesPhrase(name,focus.name))continue;
      used.add(linkKey(url));
      direct.push([name,url]);
      if(direct.length===3)break;
    }
    const suggestions=suggestedTerms(reply,text);
    const hasSearch=[...used].some(url=>new URL(url).pathname==='/results');
    if(!suggestions.length&&!hasSearch){
      const explicit=request.match(/\b(?:videos?|vidoes?) (?:about|on|for) ([^?!.\n]{5,100})/i)?.[1]?.trim();
      const subject=explicit&&!/^(?:this|that|it|the above)\b/i.test(explicit)?explicit:'';
      suggestions.push(focus?focus.name+' tutorial':subject?subject+' tutorial':
        topic?(SRCH[topic]||TOPICS[topic].name+' tutorial'):course.code+' '+course.name+' tutorial');
    }
    const searches=[];
    for(const term of suggestions){
      const url=searchURL(term);
      if(used.has(url))continue;
      used.add(url);searches.push(['Search YouTube: '+term,url]);
    }
    if(!direct.length&&!searches.length)return;
    const links=document.createElement('div');
    links.className='tutor-video-links';
    appendList(links,'Course videos',direct);
    appendList(links,'YouTube searches',searches);
    reply.after(links);
  }
  window.tutorVideoLinks={decorate};
}
installTutorVideoLinks();
