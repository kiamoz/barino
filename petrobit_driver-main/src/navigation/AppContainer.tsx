import React from "react";
import {ActivityIndicator} from "react-native";
import Signin from "screens/pages/Signin";
import Map from "screens/pages/Map";
import { Session } from "utils/driver";
import { restore } from "utils/tracking";
export default function AppContainer() {
  const [session, setSession] = React.useState<Session | null>(null);
  const [loading,setLoading]=React.useState(true);
  React.useEffect(()=>{restore().then(x=>setSession(x?.session??null)).catch(()=>{}).finally(()=>setLoading(false))},[]);
  if(loading)return <ActivityIndicator style={{flex:1}}/>;
  return session
    ? <Map session={session} onLogout={() => setSession(null)} />
    : <Signin onLogin={setSession} />;
}
