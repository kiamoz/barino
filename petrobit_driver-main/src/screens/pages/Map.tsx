import React,{useEffect,useRef,useState} from "react";
import {View,Text,AppState,Pressable,StyleSheet,Alert} from "react-native";
import * as Location from "expo-location";
import {driverApi,Session} from "utils/driver";

export default function Map({session,onLogout}:{session:Session;onLogout:()=>void}){
 const [active,setActive]=useState(false),[note,setNote]=useState("ارسال موقعیت خاموش است");
 const generation=useRef(0), stream=useRef(""), timer=useRef<ReturnType<typeof setTimeout>>();
 const api=(path:string,data={})=>driverApi(path,data,session.token);
 function stop(){
   const key=stream.current;
   stream.current="";generation.current++;
   clearTimeout(timer.current);setActive(false);setNote("ارسال موقعیت خاموش است");
   if(key)api("stop",{stream:key}).catch(()=>{if(!stream.current)setNote("ارسال متوقف شد. نشانگر حداکثر تا ۹۰ ثانیه دیگر پنهان می‌شود.")});
 }
 useEffect(()=>{
   const sub=AppState.addEventListener("change",state=>{if(state!=="active" && stream.current)stop()});
   return ()=>{sub.remove();clearTimeout(timer.current);generation.current++};
 },[]);
 async function start(){
   if(active)return;
   const id=++generation.current;
   setActive(true);setNote("در حال دریافت مجوز موقعیت…");
   try{
     const permission=await Location.requestForegroundPermissionsAsync();
     if(id!==generation.current)return;
     if(!permission.granted)throw Error("برای ارسال، دسترسی به موقعیت لازم است.");
     if(AppState.currentState!=="active")throw Error("برنامه را باز نگه دارید.");
     const {stream:key}=await api("start");
     if(id!==generation.current||AppState.currentState!=="active"){
       api("stop",{stream:key}).catch(()=>{});if(id===generation.current)stop();return;
     }
     stream.current=key;setNote("در انتظار موقعیت GPS…");
     async function publish(){
       if(id!==generation.current)return;
       try{
         const {coords}=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.High});
         if(id!==generation.current || AppState.currentState!=="active")return;
         await api("location",{stream:key,latitude:coords.latitude,longitude:coords.longitude,accuracy:coords.accuracy??0});
         if(id===generation.current)setNote("آخرین ارسال موفق "+new Date().toLocaleTimeString());
       }catch(e:any){
         if(id!==generation.current)return;
         if(e.status===401){stop();onLogout();return}
         if(e.status===409){stop();return}
         setNote("ارسال ناموفق بود. بررسی دوباره تا ۱۵ ثانیه دیگر");
       }
       if(id===generation.current)timer.current=setTimeout(publish,15000);
     }
     publish();
   }catch(e:any){if(id===generation.current){stop();setNote(e.message);if(e.status===401)onLogout()}}
 }
 return <View style={s.wrap}>
   <Text style={s.title}>{session.fullname}</Text>
   <Text style={s.text}>با شروع اشتراک، موقعیت فعلی شما تا وقتی این صفحه باز است برای مدیر بارینو روی نقشه نمایش داده می‌شود. با توقف یا خروج از صفحه، ارسال قطع می‌شود.</Text>
   <Text style={[s.text,{color:active?"#087567":"#506577",marginVertical:28}]}>{note}</Text>
   <Pressable style={[s.btn,active&&{backgroundColor:"#ae3333"}]} onPress={active?stop:start}>
     <Text style={[s.text,{color:"white"}]}>{active?"توقف اشتراک موقعیت":"شروع اشتراک موقعیت"}</Text>
   </Pressable>
   <Pressable style={{padding:18}} onPress={()=>{stop();api("logout").catch(()=>Alert.alert("خروج محلی انجام شد","ارتباط با سرور برقرار نشد."));onLogout()}}>
     <Text style={s.text}>خروج از حساب</Text>
   </Pressable>
 </View>
}
const s=StyleSheet.create({wrap:{flex:1,padding:26,justifyContent:"center",backgroundColor:"#f6faf9"},title:{fontFamily:"Peyda-Bold",textAlign:"center",fontSize:25,color:"#10273b",marginBottom:18},text:{fontFamily:"Peyda-Medium",fontSize:17,lineHeight:29,textAlign:"center",color:"#243e54"},btn:{backgroundColor:"#087567",borderRadius:12,padding:14}})
