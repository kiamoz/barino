import React from "react";
import Signin from "screens/pages/Signin";
import Map from "screens/pages/Map";
import { Session } from "utils/driver";
export default function AppContainer() {
  const [session, setSession] = React.useState<Session | null>(null);
  return session
    ? <Map session={session} onLogout={() => setSession(null)} />
    : <Signin onLogin={setSession} />;
}
