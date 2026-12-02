import { version } from '../../package.json';
const defaults={telegram:'https://esw1uj.s.gy/lagoslife',whatsapp:'',website:'',email:'Jaytechxlab@gmail.com',phone:'07040683556'};
const appId=import.meta.env.VITE_LINK_APP_ID || 'lagos-life';
const endpoint=import.meta.env.VITE_LINK_SETTINGS_URL || '';
const cacheKey=`app-links:v1:${appId}`;
export const APP_VERSION=version;
export let TELEGRAM_URL=defaults.telegram;
export let CONTACT_EMAIL=defaults.email;
export let CONTACT_PHONE=defaults.phone;
export let WHATSAPP_URL=defaults.whatsapp;
export let WEBSITE_URL=defaults.website;
let snapshot=defaults;
const listeners=new Set();
export const subscribeLinks=listener=>{listeners.add(listener);return()=>listeners.delete(listener);};
export const getLinksSnapshot=()=>snapshot;
function validate(links){
 if(!links||typeof links!=='object')throw Error('Invalid links');
 const next={...defaults};
 for(const key of Object.keys(defaults)){
  if(typeof links[key]!=='string'||links[key].length>1000)throw Error('Invalid setting');
  const value=links[key].trim();
  if(['telegram','whatsapp','website'].includes(key)&&value){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)throw Error('Unsafe URL');}
  if(key==='email'&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))throw Error('Invalid email');
  if(key==='phone'&&value&&!/^[+\d ()-]{3,40}$/.test(value))throw Error('Invalid phone');
  next[key]=value;
 }return next;
}
function apply(next){if(JSON.stringify(next)===JSON.stringify(snapshot))return;snapshot=next;TELEGRAM_URL=next.telegram;CONTACT_EMAIL=next.email;CONTACT_PHONE=next.phone;WHATSAPP_URL=next.whatsapp;WEBSITE_URL=next.website;listeners.forEach(listener=>listener());}
try{const saved=JSON.parse(localStorage.getItem(cacheKey));if(saved?.app_id===appId)apply(validate(saved.links));}catch{/* Offline defaults remain available. */}
let pending=null;
export function refreshLinks(){
 if(!endpoint)return Promise.resolve(false);
 if(pending)return pending;
 pending=(async()=>{try{
  const url=new URL(endpoint);if(url.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(url.hostname))return false;
  url.searchParams.set('app',appId);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),8000);
  let payload;
  try{const response=await fetch(url,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('Unavailable');payload=await response.json();}finally{clearTimeout(timer);}
  if(payload.app_id!==appId)throw Error('Wrong app');
  const next=validate(payload.links);apply(next);
  try{localStorage.setItem(cacheKey,JSON.stringify({app_id:appId,links:next}));}catch{/* Storage can be unavailable. */}
  return true;
 }catch{return false;}finally{pending=null;}})();return pending;
}
