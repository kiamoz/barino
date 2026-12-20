import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LogBox, StyleSheet } from "react-native";
import { ApplicationProvider, IconRegistry } from "@ui-kitten/components";
import { default as darkTheme } from "constants/theme/dark.json";
import { default as lightTheme } from "constants/theme/light.json";
import { default as customTheme } from "constants/theme/appTheme.json";
import { default as customMapping } from "constants/theme/mapping.json";
import { useCachedResources } from "hooks";
import { EvaIconsPack } from "@ui-kitten/eva-icons";
import * as eva from "@eva-design/eva";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppContainer from "navigation/AppContainer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AssetsIconsPack from "assets/AssetsIconsPack";
import { RootSiblingParent } from "react-native-root-siblings";
import { I18nManager } from "react-native";
import { HomeStateContext } from "components/MainProvider";

export default function App() {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [isLoading, setIsLoading] = useState(0);
  const [lang, setLang] = useState("en");
  React.useEffect(() => {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
    LogBox.ignoreLogs([
      "AsyncStorage has been extracted from react-native core and will be removed in a future release. It can now be installed and imported from '@react-native-async-storage/async-storage' instead of 'react-native'. See https://github.com/react-native-async-storage/async-storage",
    ]);
    AsyncStorage.getItem("theme").then((value) => {
      if (value === "light" || value === "dark") setTheme(value);
    });
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    AsyncStorage.setItem("theme", nextTheme).then(() => {
      setTheme(nextTheme);
    });
  };
  const isLoadingComplete = useCachedResources();

  if (!isLoadingComplete) {
    return null;
  } else {
    return (
      <RootSiblingParent>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <IconRegistry icons={[EvaIconsPack, AssetsIconsPack]} />
            <ApplicationProvider
              {...eva}
              theme={
                theme === "light"
                  ? { ...eva.light, ...customTheme, ...lightTheme }
                  : { ...eva.dark, ...customTheme, ...darkTheme }
              }
              /* @ts-ignore */
              customMapping={customMapping}
            >
              <SafeAreaProvider>
                <StatusBar
                  style={theme === "light" ? "dark" : "light"}
                  translucent={true}
                  backgroundColor={"#00000000"}
                />
                <HomeStateContext.Provider
                  value={{ isLoading, setIsLoading, lang, setLang }}
                >
                  <AppContainer />
                </HomeStateContext.Provider>
              </SafeAreaProvider>
            </ApplicationProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </RootSiblingParent>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
