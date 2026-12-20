import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { enableScreens } from "react-native-screens";
import { NavigationContainer, useRoute } from "@react-navigation/native";
import { useTheme } from "@ui-kitten/components";

import { RootStackParamList } from "./navigation-types";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { navigationRef } from "./RootNavigation";
import Navigator from "./Navigator";
import { checkExprireToken } from "utils/util";
import Signin from "screens/pages/Signin";
import Signup from "screens/pages/Signup";
import Home from "screens/pages/Home";
import Profile from "screens/pages/Profile";
import Map from "screens/pages/Map";
import Pdf from "screens/pages/Pdf";
import Loader from "components/Loader";
import { useHomeContext } from "components/MainProvider";
enableScreens();

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppContainer = () => {
  const themes = useTheme();
  const { isLoading, setIsLoading } = useHomeContext();
  useEffect(() => {
    checkExprireToken("token");
  }, []);
  return (
    <NavigationContainer
      ref={navigationRef}
      onStateChange={(e) => {
        let len = e?.routes.length;
        if (len) {
          let name = e?.routes[len - 1].name;
          if (name && !["Signin", "Signup"].includes(name))
            checkExprireToken("token");
        }
      }}
    >
      <View
        style={{
          backgroundColor: themes["background-basic-color-1"],
          flex: 1,
          direction: "rtl",
        }}
      >
        {isLoading > 0 ? <Loader /> : ""}

        <Stack.Navigator
          initialRouteName={"Home"}
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Signin" component={Signin} />
          <Stack.Screen name="Signup" component={Signup} />
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Map" component={Map} />
          <Stack.Screen name="Profile" component={Profile} />
          <Stack.Screen name="Pdf" component={Pdf} />
        </Stack.Navigator>
      </View>
    </NavigationContainer>
  );
};

export default AppContainer;
