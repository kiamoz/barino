import React, { useState } from "react";
import { Image, KeyboardAvoidingView, ScrollView, Text, TextInput, Pressable, StyleSheet, View } from "react-native";
import { driverApi, Session } from "utils/driver";
export default function Signin({onLogin}:{onLogin:(session:Session)=>void}) {
  const [username,user]=useState(""), [password,pass]=useState("");
  const [busy,working]=useState(false), [error,setError]=useState("");
  const [register,setRegister]=useState(false),[fullname,setFullname]=useState(""),[plate,setPlate]=useState("");
  const [plateFirst,setPlateFirst]=useState(""),[plateMiddle,setPlateMiddle]=useState(""),[plateRegion,setPlateRegion]=useState("");
  function normalizeMobile(value:string){return value.replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632));}
  async function submit(){
    if(busy)return;
    const mobile=normalizeMobile(username.trim());
    if(!/^09[0-9]{9}$/.test(mobile)){setError("شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.");return;}
    if(!username.trim()||!password||(register&&(!fullname.trim()||plateFirst.length!==2||plateMiddle.length!==3||plateRegion.length!==2))){setError(register?"همهٔ بخش‌های پلاک کامیون را کامل کنید.":"نام کاربری و رمز عبور را وارد کنید.");return;}
    if(register&&password.length<6){setError("رمز عبور باید حداقل ۶ نویسه باشد.");return;}
    working(true);setError("");
    try{
      if(register){
        const plate=plateFirst+"ع"+plateMiddle+" ایران "+plateRegion;
        const result=await driverApi("register",{username:mobile,password,fullname:fullname.trim(),plate});
        setError(result.pending?"درخواست شما ثبت شد. بعد از تأیید مدیر می‌توانید وارد شوید.":"ثبت‌نام انجام شد.");
        setRegister(false);pass("");setPlateFirst("");setPlateMiddle("");setPlateRegion("");
      } else onLogin(await driverApi("sign-in",{username:mobile,password}));
    }
    catch(e:any){setError(e.message);working(false);}
  }
  return <KeyboardAvoidingView style={{flex:1,backgroundColor:"#f6faf9"}} behavior="height">
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.wrap}>
      <Image source={require("../../../assets/truck_logo.png")} style={{height:70,width:70,alignSelf:"center"}} />
      <Text style={s.title}>بارینو | {register?"ثبت‌نام راننده":"ورود راننده"}</Text>
      {register&&<><Text style={s.label}>نام و نام خانوادگی</Text><TextInput accessibilityLabel="نام و نام خانوادگی" value={fullname} onChangeText={setFullname} maxLength={100} style={s.input}/></>}
      <Text style={s.label}>شماره موبایل</Text>
      <TextInput accessibilityLabel="شماره موبایل" value={username} onChangeText={v=>user(normalizeMobile(v).replace(/[^0-9]/g,"").slice(0,11))} keyboardType="phone-pad" maxLength={11} placeholder="09123456789" autoCapitalize="none" autoCorrect={false} style={s.input}/>
      {register&&<><Text style={s.label}>پلاک کامیون عمومی</Text><View style={s.plate}><TextInput accessibilityLabel="دو رقم اول پلاک" value={plateFirst} onChangeText={v=>setPlateFirst(v.replace(/[^0-9۰-۹٠-٩]/g,"").slice(0,2))} keyboardType="number-pad" maxLength={2} placeholder="۱۲" style={s.plateInput}/><Text style={s.plateLetter}>ع</Text><TextInput accessibilityLabel="سه رقم وسط پلاک" value={plateMiddle} onChangeText={v=>setPlateMiddle(v.replace(/[^0-9۰-۹٠-٩]/g,"").slice(0,3))} keyboardType="number-pad" maxLength={3} placeholder="۳۴۵" style={s.plateInput}/><View style={s.iran}><Text style={s.iranLabel}>ایران</Text><TextInput accessibilityLabel="کد دو رقمی ایران" value={plateRegion} onChangeText={v=>setPlateRegion(v.replace(/[^0-9۰-۹٠-٩]/g,"").slice(0,2))} keyboardType="number-pad" maxLength={2} placeholder="۶۷" style={s.iranInput}/></View></View><Text style={s.hint}>۲ رقم، حرف ع، ۳ رقم، کد ایران ۲ رقمی</Text></>}
      <Text style={s.label}>رمز عبور{register?" (حداقل ۶ نویسه)":""}</Text>
      <TextInput accessibilityLabel="رمز عبور" value={password} onChangeText={pass} secureTextEntry autoCapitalize="none" onSubmitEditing={submit} style={s.input}/>
      {!!error && <Text style={[s.label,{color:"#a12d2d"}]}>{error}</Text>}
      <Pressable disabled={busy} onPress={submit} style={s.button}><Text style={s.cta}>{busy?(register?"در حال ثبت…":"در حال ورود…"):register?"ثبت درخواست راننده":"ورود"}</Text></Pressable>
      <Pressable disabled={busy} onPress={()=>{setRegister(!register);setError("");setPlateFirst("");setPlateMiddle("");setPlateRegion("")}} style={{padding:18}}><Text style={s.label}>{register?"قبلاً حساب دارید؟ ورود":"حساب ندارید؟ ثبت‌نام راننده"}</Text></Pressable>
    </ScrollView>
  </KeyboardAvoidingView>
}
const s=StyleSheet.create({
 wrap:{flexGrow:1,justifyContent:"center",padding:28,paddingTop:52},
 title:{fontFamily:"Peyda-Bold",fontSize:26,textAlign:"center",color:"#10273b",marginVertical:24},
 label:{fontFamily:"Peyda-Medium",textAlign:"right",fontSize:16,color:"#23465a",marginBottom:6},
 input:{backgroundColor:"white",borderWidth:1,borderColor:"#cad7df",borderRadius:12,padding:12,marginBottom:18,textAlign:"left",fontSize:17},
 plate:{height:58,backgroundColor:"#f4d45d",borderWidth:2,borderColor:"#263746",borderRadius:7,flexDirection:"row",alignItems:"center",justifyContent:"space-around",marginBottom:6},plateInput:{width:54,padding:4,textAlign:"center",fontSize:19,fontWeight:"700",color:"#152b36"},plateLetter:{fontSize:22,fontWeight:"700",color:"#152b36"},iran:{height:52,minWidth:48,borderLeftWidth:1,borderLeftColor:"#59666a",alignItems:"center",justifyContent:"center"},iranLabel:{fontSize:10,color:"#152b36"},iranInput:{width:45,padding:0,textAlign:"center",fontSize:15,color:"#152b36"},hint:{fontFamily:"Peyda-Medium",fontSize:12,textAlign:"right",color:"#506577",marginBottom:17},
 button:{backgroundColor:"#087567",marginTop:8,borderRadius:12,padding:13},
 cta:{color:"white",textAlign:"center",fontFamily:"Peyda-Bold",fontSize:19}
})
