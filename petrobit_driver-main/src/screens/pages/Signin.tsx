import React, { useState } from "react";
import { Image, KeyboardAvoidingView, ScrollView, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { driverApi, Session } from "utils/driver";
export default function Signin({onLogin}:{onLogin:(session:Session)=>void}) {
  const [username,user]=useState(""), [password,pass]=useState("");
  const [busy,working]=useState(false), [error,setError]=useState("");
  const [register,setRegister]=useState(false),[fullname,setFullname]=useState(""),[plate,setPlate]=useState("");
  async function submit(){
    if(busy)return;
    if(!username.trim()||!password||(register&&(!fullname.trim()||!plate.trim()))){setError("همهٔ فیلدهای الزامی را تکمیل کنید.");return;}
    if(register&&password.length<6){setError("رمز عبور باید حداقل ۶ نویسه باشد.");return;}
    working(true);setError("");
    try{
      if(register){
        const result=await driverApi("register",{username:username.trim(),password,fullname:fullname.trim(),plate:plate.trim()});
        setError(result.pending?"درخواست شما ثبت شد. بعد از تأیید مدیر می‌توانید وارد شوید.":"ثبت‌نام انجام شد.");
        setRegister(false);pass("");
      } else onLogin(await driverApi("sign-in",{username:username.trim(),password}));
    }
    catch(e:any){setError(e.message);working(false);}
  }
  return <KeyboardAvoidingView style={{flex:1,backgroundColor:"#f6faf9"}} behavior="height">
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.wrap}>
      <Image source={require("../../../assets/truck_logo.png")} style={{height:70,width:70,alignSelf:"center"}} />
      <Text style={s.title}>بارینو | {register?"ثبت‌نام راننده":"ورود راننده"}</Text>
      {register&&<><Text style={s.label}>نام و نام خانوادگی</Text><TextInput accessibilityLabel="نام و نام خانوادگی" value={fullname} onChangeText={setFullname} maxLength={100} style={s.input}/></>}
      <Text style={s.label}>نام کاربری</Text>
      <TextInput accessibilityLabel="نام کاربری" value={username} onChangeText={user} autoCapitalize="none" autoCorrect={false} style={s.input}/>
      {register&&<><Text style={s.label}>پلاک خودرو</Text><TextInput accessibilityLabel="پلاک خودرو" value={plate} onChangeText={setPlate} maxLength={32} placeholder="مثلاً ۱۲ ب ۳۴۵ ایران ۶۷" style={s.input}/></>}
      <Text style={s.label}>رمز عبور{register?" (حداقل ۶ نویسه)":""}</Text>
      <TextInput accessibilityLabel="رمز عبور" value={password} onChangeText={pass} secureTextEntry autoCapitalize="none" onSubmitEditing={submit} style={s.input}/>
      {!!error && <Text style={[s.label,{color:"#a12d2d"}]}>{error}</Text>}
      <Pressable disabled={busy} onPress={submit} style={s.button}><Text style={s.cta}>{busy?(register?"در حال ثبت…":"در حال ورود…"):register?"ثبت درخواست راننده":"ورود"}</Text></Pressable>
      <Pressable disabled={busy} onPress={()=>{setRegister(!register);setError("")}} style={{padding:18}}><Text style={s.label}>{register?"قبلاً حساب دارید؟ ورود":"حساب ندارید؟ ثبت‌نام راننده"}</Text></Pressable>
    </ScrollView>
  </KeyboardAvoidingView>
}
const s=StyleSheet.create({
 wrap:{flexGrow:1,justifyContent:"center",padding:28,paddingTop:52},
 title:{fontFamily:"Peyda-Bold",fontSize:26,textAlign:"center",color:"#10273b",marginVertical:24},
 label:{fontFamily:"Peyda-Medium",textAlign:"right",fontSize:16,color:"#23465a",marginBottom:6},
 input:{backgroundColor:"white",borderWidth:1,borderColor:"#cad7df",borderRadius:12,padding:12,marginBottom:18,textAlign:"left",fontSize:17},
 button:{backgroundColor:"#087567",marginTop:8,borderRadius:12,padding:13},
 cta:{color:"white",textAlign:"center",fontFamily:"Peyda-Bold",fontSize:19}
})
