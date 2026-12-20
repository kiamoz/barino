import React, { useState } from "react";
import { Image, KeyboardAvoidingView, ScrollView, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { driverApi, Session } from "utils/driver";
export default function Signin({onLogin}:{onLogin:(session:Session)=>void}) {
  const [username,user]=useState(""), [password,pass]=useState("");
  const [busy,working]=useState(false), [error,setError]=useState("");
  async function submit(){
    if(busy)return;
    if(!username.trim()||!password){setError("نام کاربری و رمز عبور را وارد کنید.");return;}
    working(true);setError("");
    try{onLogin(await driverApi("sign-in",{username:username.trim(),password}));}
    catch(e:any){setError(e.message);working(false);}
  }
  return <KeyboardAvoidingView style={{flex:1,backgroundColor:"#f6faf9"}} behavior="height">
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.wrap}>
      <Image source={require("../../../assets/truck_logo.png")} style={{height:70,width:70,alignSelf:"center"}} />
      <Text style={s.title}>بارینو | ورود راننده</Text>
      <Text style={s.label}>نام کاربری</Text>
      <TextInput accessibilityLabel="نام کاربری" value={username} onChangeText={user} autoCapitalize="none" autoCorrect={false} style={s.input}/>
      <Text style={s.label}>رمز عبور</Text>
      <TextInput accessibilityLabel="رمز عبور" value={password} onChangeText={pass} secureTextEntry autoCapitalize="none" onSubmitEditing={submit} style={s.input}/>
      {!!error && <Text style={[s.label,{color:"#a12d2d"}]}>{error}</Text>}
      <Pressable disabled={busy} onPress={submit} style={s.button}><Text style={s.cta}>{busy?"در حال ورود…":"ورود"}</Text></Pressable>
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
