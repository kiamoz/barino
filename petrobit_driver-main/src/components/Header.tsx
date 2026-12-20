import React, { useEffect, useState } from "react";
import {
  Container,
  Content,
  Text,
  NavigationAction,
  HStack,
  VStack,
} from "components";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { navigate } from "navigation/RootNavigation";
import {
  Layout,
  StyleService,
  useStyleSheet,
  useTheme,
  Icon,
  Divider,
} from "@ui-kitten/components";
import { useLayout } from "hooks";
import { getUser, logout } from "utils/util";
import { useHomeContext } from "./MainProvider";
export default function Header(props: any) {
  const { setLang } = useHomeContext();
  const { top } = useLayout();
  const styles = useStyleSheet(themedStyles);
  const handleLogout = () => {
    logout();
    setLang("en");
    navigate("Signin");
  };

  return (
    <>
      <HStack level="5" style={[{ paddingTop: top + 8 }]} itemsCenter>
        {/* <NavigationAction
          icon="dot_six"
          status="basic"
          onPress={() => console.log("press")}
        /> */}
        <Text category="h7" status="white">
          {props ? props.title : ""}
        </Text>
        {/* <NavigationAction
          icon="user_circle"
          status="basic"
          onPress={handleLogout}
        /> */}
      </HStack>
      <VStack level="5" ph={16} pb={24} style={styles.header}>
        <HStack style={{ display: "flex", justifyContent: "center" }}>
          <Text
            status="white"
            category="h2"
            center={true}
            onPress={handleLogout}
          >
            {props["user"]["fullname"]}
          </Text>
        </HStack>
      </VStack>
    </>
  );
}
const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomRightRadius: 24,
    borderBottomLeftRadius: 24,
    paddingTop: 24,
  },
  content: {},
  iconHeader: {
    width: 16,
    height: 16,
    tintColor: "text-white-color",
  },
  tag: {
    backgroundColor: "background-basic-color-1",
    borderRadius: 99,
    padding: 4,
    paddingHorizontal: 8,
  },
  logo: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  bottom: {
    paddingTop: 12,
    paddingHorizontal: 24,
  },
  logoApp: {
    width: 32,
    height: 32,
  },
});
