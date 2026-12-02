import { useEffect, useSyncExternalStore } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { subscribeLinks,getLinksSnapshot,refreshLinks } from '../lib/links';
export default function LinkSettingsBoundary({render}) {
 useSyncExternalStore(subscribeLinks,getLinksSnapshot,getLinksSnapshot);
 useEffect(()=>{
  let disposed=false,handle;
  const refresh=()=>{if(!document.hidden)void refreshLinks();};
  refresh();
  window.addEventListener('focus',refresh);window.addEventListener('online',refresh);document.addEventListener('visibilitychange',refresh);
  const timer=setInterval(refresh,30000);
  CapacitorApp.addListener('appStateChange',({isActive})=>{if(isActive)void refreshLinks();}).then(h=>{if(disposed)h.remove();else handle=h;}).catch(()=>{});
  return()=>{disposed=true;handle?.remove();clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[]);
 return render();
}
