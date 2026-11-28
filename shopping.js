import {safeUrl} from './list.js';

const STORAGE='xmas-checklist-preview-v1';
const params=new URLSearchParams(location.hash.slice(1));
const token=params.get('mom')||'', endpoint=params.get('endpoint')||'';
function validEndpoint(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='script.google.com'&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/macros\/s\/[\w-]+\/exec$/.test(u.pathname)||u.protocol==='https:'&&u.hostname==='script.google.com'&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/a\/macros\/[\w.-]+\/s\/[\w-]+\/exec$/.test(u.pathname)}catch{return false}}
const connected=/^[a-f0-9]{64}$/i.test(token)&&validEndpoint(endpoint);
const invalidLink=Boolean(token||endpoint)&&!connected;
let ready=false, states=new Map();
const drafts=new Map();
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
function giftId(g){return String(g.id||g.url)}
function blank(){return {ordered:false,delivered:false,alternativeUrl:'',note:'',review:'',reply:'',notified:false}}
function getState(g){return states.get(giftId(g))||blank()}
function saveLocal(){try{localStorage.setItem(STORAGE,JSON.stringify([...states]));return true}catch{return false}}
async function api(action,g,extra={}){const payload={token,action,...(g?{id:giftId(g),name:g.name}:{}),...extra};const response=await fetch(endpoint,{method:'POST',body:new URLSearchParams({payload:JSON.stringify(payload)}),credentials:'omit',redirect:'follow'});if(!response.ok)throw Error('Could not reach the checklist service.');const data=await response.json();if(!data.ok)throw Error(data.error||'Could not save the update.');return data}
export async function loadShopping(){const label=document.getElementById('shopping-mode');if(invalidLink){label.textContent='This private checklist link is incomplete. Ask Chris for a fresh link.';return}
  if(!connected){try{const entries=JSON.parse(localStorage.getItem(STORAGE)||'[]');if(Array.isArray(entries))states=new Map(entries.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[1]&&typeof x[1]==='object'))}catch{}ready=true;label.textContent='Preview checklist: checkmarks stay on this device. Alternative suggestions can be shared manually. Chris’s private shopping link enables syncing.';return}
  label.textContent='Connecting to Mom’s private checklist…';
  try{const data=await api('read');states=new Map((data.states||[]).map(s=>[s.id,s]));ready=true;label.textContent='Private shopping checklist connected. Checkmarks save automatically.'}catch(e){label.textContent='Checklist connection failed. Refresh to retry or ask Chris for a fresh private link.';console.error(e)}
}
export function mountShopping(g){
  const box=el('section','shopping-checklist'), id=giftId(g);let state=getState(g);
  box.append(el('h4','','Mom’s shopping checklist'));
  function checkbox(label,value){const wrap=el('label','check-row'),input=el('input');input.type='checkbox';input.checked=Boolean(value);input.disabled=!ready;wrap.append(input,el('span','',label));return {wrap,input}}
  const o=checkbox('Ordered',state.ordered), d=checkbox('Delivered',state.delivered);
  const a=checkbox('Suggest an alternative',Boolean(state.alternativeUrl)||drafts.has(id));
  const info=el('p','check-message');info.setAttribute('role','status');info.setAttribute('aria-live','polite');
  const review=el('p','review-state');
  function showReview(){review.hidden=!state.alternativeUrl;review.textContent=state.alternativeUrl?(state.review||'Pending confirmation')+(state.reply?' — '+state.reply:'') : ''}
  box.append(o.wrap,d.wrap,a.wrap,review);
  const form=el('form','alternative-form');form.hidden=!a.input.checked;
  const draft=drafts.get(id)||{url:state.alternativeUrl||'',note:state.note||''};
  const url=el('input');url.type='url';url.required=true;url.maxLength=2000;url.placeholder='https://…';url.value=draft.url;
  const note=el('textarea');note.rows=3;note.maxLength=2000;note.placeholder='Found a better deal, different color, or similar product…';note.value=draft.note;
  function labeled(text,input){const label=el('label','field-label',text);label.append(input);return label}
  const send=el('button','suggest-send',connected?'Send to Chris for confirmation':'Share suggestion with Chris');send.type='submit';send.disabled=!ready;
  form.append(labeled('Alternative product link',url),labeled('Note for Chris',note),send,el('p','meta','The original gift stays on the list unless Chris confirms a change.'));
  box.append(form,info);showReview();
  function syncInputs(){o.input.checked=Boolean(state.ordered);d.input.checked=Boolean(state.delivered)}
  async function updateStatus(){const ordered=o.input.checked,delivered=d.input.checked;
    o.input.disabled=d.input.disabled=true;info.textContent=connected?'Saving…':'Saving on this device…';
    try{if(connected){const result=await api('status',g,{ordered,delivered});state=result.state;states.set(id,state);info.textContent='Saved.'}
      else{state={...state,ordered,delivered};states.set(id,state);info.textContent=saveLocal()?'Saved on this device only.':'Saved for this session only.'}
      syncInputs();showReview();
    }catch(e){syncInputs();info.textContent='Not confirmed saved. Refresh to check, then try again.';console.error(e)}
    finally{o.input.disabled=d.input.disabled=!ready}
  }
  o.input.addEventListener('change',()=>{if(!o.input.checked)d.input.checked=false;updateStatus()});
  d.input.addEventListener('change',()=>{if(d.input.checked)o.input.checked=true;updateStatus()});
  a.input.addEventListener('change',()=>{form.hidden=!a.input.checked;if(a.input.checked)url.focus();else drafts.delete(id)});
  for(const input of [url,note])input.addEventListener('input',()=>drafts.set(id,{url:url.value,note:note.value}));
  form.addEventListener('submit',async event=>{event.preventDefault();const alternativeUrl=safeUrl(url.value.trim()),message=note.value.trim();if(!alternativeUrl){info.textContent='Please enter a valid product link.';return}send.disabled=true;
    try{if(connected){info.textContent='Sending suggestion…';const result=await api('suggest',g,{alternativeUrl,note:message});state=result.state;states.set(id,state);drafts.delete(id);showReview();info.textContent=result.state.notified?'Saved for Chris’s confirmation. Email notification sent.':'Saved for Chris’s confirmation. Email was not sent; retry to notify him.'}
      else{const text='Christmas gift alternative for '+g.name+'\nOriginal: '+g.url+'\nAlternative: '+alternativeUrl+'\nNote: '+message;
        if(navigator.share){await navigator.share({title:'Christmas gift alternative',text});info.textContent='Share sheet closed. Your suggestion is not synced.'}
        else{try{await navigator.clipboard.writeText(text);info.textContent='Copied. Paste into a message to Chris.'}catch{window.prompt('Copy and send this to Chris:',text);info.textContent='Send the copied suggestion to Chris manually.'}}}
    }catch(e){info.textContent=e.name==='AbortError'?'Sharing cancelled.':'Not confirmed sent. Please try again.';console.error(e)}
    finally{send.disabled=!ready}
  });
  return box;
}
