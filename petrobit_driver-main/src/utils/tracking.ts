import * as Tasks from "expo-task-manager";
import * as Location from "expo-location";
import * as SecureStore from "expo-secure-store";
import { driverApi, Session } from "./driver";

export const TASK = "location-tracking";
const STORAGE = "barino.sharing.v1";
type Sharing = {session: Session; stream: string; last?: number};
export async function saved():Promise<Sharing|null> {
  const value=await SecureStore.getItemAsync(STORAGE);
  return value?JSON.parse(value):null;
}
const running=()=>Location.hasStartedLocationUpdatesAsync(TASK);
let disabled=false;
export async function endSharing(){
  disabled=true;
  const data=await saved();
  await SecureStore.deleteItemAsync(STORAGE);
  const remote=data ? driverApi("stop",{stream:data.stream},data.session.token).then(()=>true,()=>false) : Promise.resolve(true);
  if(await running())await Location.stopLocationUpdatesAsync(TASK);
  return remote;
}
export async function restore(){
 const data=await saved();
 if(!data)return null;
 if(!await running() || !(await Location.getBackgroundPermissionsAsync()).granted){
   await endSharing();return null;
 }
 return data;
}
export async function begin(session:Session){
 lastSent=0;
 if(!await Tasks.isAvailableAsync())throw Error("برای اجرای پس‌زمینه، نسخهٔ نصب‌شدهٔ اندروید بارینو لازم است.");
 if(!await Location.hasServicesEnabledAsync())throw Error("موقعیت دستگاه را روشن کنید.");
 const {stream}=await driverApi("start",{},session.token);
 try{
   await SecureStore.setItemAsync(STORAGE,JSON.stringify({session,stream}));
   disabled=false;
   await Location.startLocationUpdatesAsync(TASK,{
     accuracy:Location.Accuracy.High,timeInterval:15000,distanceInterval:0,
     foregroundService:{
       notificationTitle:"بارینو | اشتراک موقعیت فعال است",
       notificationBody:"مدیر بارینو موقعیت شما را می‌بیند. برای توقف وارد برنامه شوید.",
       notificationColor:"#087567",killServiceOnDestroy:true,
     }
   });
   if(!await running())throw Error("سرویس موقعیت فعال نشد.");
 }catch(e){await endSharing().catch(()=>{});throw e}
}
export let lastSent=0;
Tasks.defineTask(TASK,async ({data,error})=>{
 if(disabled)return;
 const share=await saved();
 if(!share)return;
 if(error){
   if(!(await Location.getBackgroundPermissionsAsync()).granted)await endSharing();
   return;
 }
 const list=(data as {locations?: Location.LocationObject[]})?.locations;
 if(!list?.length)return;
 const point=list[list.length-1];
 if(Date.now()-point.timestamp>90000||disabled)return;
 try{
   const {latitude,longitude,accuracy}=point.coords;
   await driverApi("location",{stream:share.stream,latitude,longitude,accuracy:accuracy??0},share.session.token);
   lastSent=Date.now();
 }catch(e:any){
   if([401,403,409].includes(e.status)&&(await saved())?.stream===share.stream)await endSharing();
 }
});

