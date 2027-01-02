const {execFileSync}=require('node:child_process');

const base=process.argv[2];
const head=process.argv[3]||'HEAD';
if(!base) throw Error('Supply the previous published commit or pull request base.');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'});

function hostedRuntime(file){
  if(file==='StudyGOAT.html'||file==='index.html')return true;
  if(!/^(courses|assets)\//.test(file))return false;
  // Course build tools and documentation are not loaded by the hosted application.
  return !/\.(cjs|md)$/i.test(file)&&!/(?:^|\/)[^/]*LICENSE[^/]*$/i.test(file);
}

function versionAt(commit){
  const html=git('show',`${commit}:StudyGOAT.html`);
  const version=html.match(/<span id="appVersion">(\d{4}\.\d{2}\.\d{2}\.\d+)<\/span>/)?.[1];
  if(!version)throw Error(`Missing valid hosted build number at ${commit}.`);
  return version;
}

const changed=git('diff','--no-renames','--name-only','-z',base,head,'--','StudyGOAT.html','index.html','courses','assets').split('\0').filter(hostedRuntime);
if(!changed.length){
  console.log('PASS: no hosted runtime change requires a new build number.');
}else{
  const previous=versionAt(base),next=versionAt(head);
  const before=previous.split('.').map(Number),after=next.split('.').map(Number);
  const first=after.findIndex((part,i)=>part!==before[i]);
  if(first<0||after[first]<before[first])throw Error(`Hosted runtime changed but build ${next} does not advance ${previous}. Update appVersion and the matching CHANGELOG entry so installed apps can detect the release.`);
  console.log(`PASS: hosted runtime build advances from ${previous} to ${next}.`);
}
