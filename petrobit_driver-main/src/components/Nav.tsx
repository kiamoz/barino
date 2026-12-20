import * as React from "react";
import { Image, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useLayout } from "hooks";
import {
  Layout,
  StyleService,
  useStyleSheet,
  useTheme,
  Icon,
  Divider,
} from "@ui-kitten/components";

import {
  Container,
  Content,
  Text,
  NavigationAction,
  HStack,
  VStack,
} from "components";
import Images from "assets/images";
import { navigate } from "navigation/RootNavigation";

export default function Nav() {
  const theme = useTheme();
  const { goBack } = useNavigation();
  const { bottom } = useLayout();
  const styles = useStyleSheet(themedStyles);
  const [activeTab, setActiveTab] = React.useState(0);
  return (
    <Layout style={[styles.bottom, { paddingBottom: bottom + 8 }]} level="3">
      <HStack style={{ display: "flex", justifyContent: "center" }}>
        {DATA_BOTTOM.map((item, i) => {
          const isActive = i === activeTab;
          if (item.icon === "logo") {
            return (
              <TouchableOpacity
                key={i}
                onPress={() => {
                  navigate("Home");
                }}
              >
                <Image
                  source={Images.logo}
                  //@ts-ignore
                  style={styles.logoApp}
                />
              </TouchableOpacity>
            );
          }
          return (
            <VStack
              key={i}
              itemsCenter
              // onPress={() => {
              //   setActiveTab(i);
              //   if (item["navigate"]) navigate(item["navigate"]);
              // }}
            >
              <Icon
                pack="assets"
                name={item.icon}
                style={{
                  width: 20,
                  height: 20,
                  tintColor: !isActive
                    ? theme["text-platinum-color"]
                    : theme["text-secondary-color"],
                }}
              />
              <Text
                category="c1"
                marginTop={6}
                status={isActive ? "primary" : "basic"}
              >
                {/* {item.title} */}
              </Text>
            </VStack>
          );
        })}
      </HStack>
    </Layout>
  );
}

const DATA_BOTTOM = [
  // {
  //   title: "خانه",
  //   icon: "house",
  //   navigate: "Home",
  // },
  // {
  //   title: "پیگیری",
  //   icon: "card_holder",
  // },
  {
    icon: "logo",
  },
  // {
  //   title: "پشتیبانی",
  //   icon: "user",
  // },
  // {
  //   title: "پروفایل",
  //   icon: "user_circle",
  //   // navigate: 'Profile'
  // },
];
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
