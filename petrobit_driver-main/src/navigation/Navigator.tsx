import * as React from "react";

import { NavList } from "./navigation-types";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import NavIntro from "screens/NavIntro";
import Signin from "screens/pages/Signin";
import Signup from "screens/pages/Signup";
import { useRoute } from "@react-navigation/native";
import { checkExprireToken } from "utils/util";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Home from "screens/pages/Home";
import { navigate } from "./RootNavigation";
import Profile from "screens/pages/Profile";
import Map from "screens/pages/Map";

const Stack = createNativeStackNavigator<NavList>();

const Navigator = () => {
  const [auth, setAuth] = React.useState(false);

  const route = useRoute();
  console.log(route.name);
  React.useEffect(() => {
    checkExprireToken("token", setAuth);
  }, [route.name]);
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={auth ? "Home" : "Signin"}
    >
      <Stack.Screen name="Signin" component={Signin} />
      <Stack.Screen name="Signup" component={Signup} />
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Map" component={Map} />
      <Stack.Screen name="Profile" component={Profile} />
    </Stack.Navigator>
  );
};
export default Navigator;
