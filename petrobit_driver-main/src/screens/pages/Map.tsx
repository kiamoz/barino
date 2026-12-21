import React,{useEffect,useState} from "react";
import {ScrollView,Text,AppState,Pressable,StyleSheet,Alert,Linking,Platform,PermissionsAndroid} from "react-native";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import {driverApi,Session} from "utils/driver";
import {begin,endSharing,restore,lastSent} from "utils/tracking";

const consent=()=>new Promise<boolean>(resolve=>Alert.alert(
 "اجازهٔ ارسال موقعیت در پس‌زمینه",
 "بارینو حتی با بسته بودن صفحه یا قفل بودن گوشی، موقعیت دقیق شما را برای مدیر ناوگان ارسال می‌کند تا روی نقشه ببیند. فقط آخرین نقطه نگهداری می‌شود. در تنظیمات اندروید گزینهٔ «همیشه مجاز» را انتخاب کنید. هر زمان می‌توانید در برنامه ارسال را متوقف کنید.",
 [{text:"انصراف",style:"cancel",onPress:()=>resolve(false)},{text:"موافقم و ادامه می‌دهم",onPress:()=>resolve(true)}],
 {cancelable:false}
));
export default function Map({session,onLogout}:{session:Session;onLogout:()=>void}){
 const [active,setActive]=useState(false),[busy,setBusy]=useState(true);
 const [hasWaybill,setHasWaybill]=useState(!!session.has_waybill);
 const [note,setNote]=useState(""),[settings,setSettings]=useState(false);
 useEffect(()=>{
   let mounted=true;
   async function sync(){
    try{
     const profile=await driverApi("me",{},session.token);
     if(!mounted)return;
     const ready=!!profile.has_waybill;setHasWaybill(ready);
     const current=ready?await restore():(await endSharing(),null);
     if(!mounted)return;
     setActive(!!current);
     if(current)setNote(lastSent?"آخرین ارسال موفق "+new Date(lastSent).toLocaleTimeString():"سرویس فعال است. در انتظار تأیید ارسال موقعیت…");
    }catch(e:any){if(mounted){setNote(e.message||"امکان بررسی وضعیت موقعیت وجود ندارد.");if(e.status===401)onLogout()}}
    finally{if(mounted)setBusy(false)}
   }
   sync();
   const timer=setInterval(()=>{if(AppState.currentState==="active"&&active)sync()},10000);
   return ()=>{mounted=false;clearInterval(timer)};
 },[active]);
 async function pickWaybill(source:"camera"|"library"){
  setBusy(true);setNote("");
  try{
   const permission=source==="camera"?await ImagePicker.requestCameraPermissionsAsync():await ImagePicker.requestMediaLibraryPermissionsAsync();
   if(!permission.granted)throw Error("برای انتخاب عکس بارنامه، دسترسی لازم را مجاز کنید.");
   const result=source==="camera"
    ?await ImagePicker.launchCameraAsync({mediaTypes:ImagePicker.MediaTypeOptions.Images,quality:0.65,base64:true})
    :await ImagePicker.launchImageLibraryAsync({mediaTypes:ImagePicker.MediaTypeOptions.Images,quality:0.65,base64:true});
   if(result.canceled)return;
   const image=result.assets?.[0]?.base64;
   if(!image)throw Error("خواندن تصویر انتخاب‌شده انجام نشد.");
   await driverApi("upload-waybill",{image},session.token);
   setHasWaybill(true);setNote("تصویر بارنامه ثبت شد. حالا می‌توانید اشتراک موقعیت را شروع کنید.");
  }catch(e:any){setNote(e.message);if(e.status===401)onLogout()}
  finally{setBusy(false)}
 }
 async function start(){
   setBusy(true);setSettings(false);setNote("");
   try{
    if(!await consent())return;
    if(!(await Location.requestForegroundPermissionsAsync()).granted){
      setSettings(true);throw Error("دسترسی به موقعیت داده نشد. ارسال شروع نشد.");
    }
    if(Platform.OS==="android"&&Number(Platform.Version)>=33){
      const p=PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
      if(await PermissionsAndroid.request(p)!==PermissionsAndroid.RESULTS.GRANTED){
        setSettings(true);throw Error("برای نمایش وضعیت اشتراک، اعلان را مجاز کنید.");
      }
    }
    if(!(await Location.requestBackgroundPermissionsAsync()).granted){
      setSettings(true);throw Error("مجوز پس‌زمینه داده نشد. موقعیت ارسال نمی‌شود.");
    }
    if(AppState.currentState!=="active")throw Error("پس از بازگشت از تنظیمات دوباره شروع را بزنید.");
    await begin(session);setActive(true);setNote("در انتظار موقعیت…");
   }catch(e:any){setNote(e.message);if(e.status===401)onLogout()}
   finally{setBusy(false)}
 }
 async function stop(logout=false){
   setBusy(true);
   try{
     const confirmed=await endSharing();setActive(false);
     setNote(confirmed?"اشتراک موقعیت متوقف شد.":"ارسال قطع شد. نشانگر تا ۹۰ ثانیه دیگر پنهان می‌شود.");
     if(logout){await driverApi("logout",{},session.token).catch(()=>{});onLogout()}
   }catch{setSettings(true);setNote("توقف سرویس تأیید نشد. مجوز موقعیت را در تنظیمات ببندید.")}
   finally{setBusy(false)}
 }
 return <ScrollView contentContainerStyle={s.wrap}>
   <Text style={s.title}>{session.fullname}</Text>
   {!!session.plate && <Text style={s.text}>پلاک خودرو  {session.plate}</Text>}
   <Text style={s.text}>با شروع اشتراک، موقعیت شما در زمان استفاده و در پس‌زمینه روی نقشهٔ مدیر بارینو نمایش داده می‌شود. برای قطع ارسال، دکمهٔ توقف را بزنید.</Text>
   {!hasWaybill&&<><Text style={[s.text,{marginTop:18,fontWeight:"700"}]}>برای ادامه، عکس بارنامه را بارگذاری کنید.</Text><Pressable disabled={busy} style={s.btn} onPress={()=>Alert.alert("عکس بارنامه","عکس را بگیرید یا از گالری انتخاب کنید.",[{text:"انصراف",style:"cancel"},{text:"گرفتن عکس",onPress:()=>pickWaybill("camera")},{text:"انتخاب از گالری",onPress:()=>pickWaybill("library")}])}><Text style={[s.text,{color:"white"}]}>{busy?"در حال بررسی…":"بارگذاری عکس بارنامه"}</Text></Pressable></>}
   <Text style={[s.text,{color:active?"#087567":"#506577",marginVertical:22}]}>{note||"اشتراک موقعیت خاموش است"}</Text>
   {settings&&<Pressable onPress={()=>Linking.openSettings()}><Text style={s.text}>باز کردن تنظیمات برنامه</Text></Pressable>}
   {hasWaybill&&<Pressable disabled={busy} style={[s.btn,active&&{backgroundColor:"#ae3333"}]} onPress={()=>active?stop():start()}>
     <Text style={[s.text,{color:"white"}]}>{busy?"در حال بررسی…":active?"توقف اشتراک موقعیت":"شروع اشتراک موقعیت"}</Text>
   </Pressable>}
   <Pressable disabled={busy} style={{padding:18}} onPress={()=>stop(true)}><Text style={s.text}>خروج از حساب</Text></Pressable>
 </ScrollView>
}
const s=StyleSheet.create({wrap:{flexGrow:1,padding:26,justifyContent:"center",backgroundColor:"#f6faf9"},title:{fontFamily:"Peyda-Bold",textAlign:"center",fontSize:25,color:"#10273b",marginBottom:18},text:{fontFamily:"Peyda-Medium",fontSize:17,lineHeight:29,textAlign:"center",color:"#243e54"},btn:{backgroundColor:"#087567",borderRadius:12,padding:14}})
