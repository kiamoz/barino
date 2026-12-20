import { useIsFocused, useNavigation } from "@react-navigation/native";
import {
  Button,
  Divider,
  StyleService,
  useStyleSheet,
  useTheme,
} from "@ui-kitten/components";
import { useLayout } from "hooks";
import React, { useEffect, useState } from "react";
import { Linking, Platform } from "react-native";

import { Container, Content, HStack, Text, VStack } from "components";
import Header from "components/Header";
import { useHomeContext } from "components/MainProvider";
import Popup from "components/Modal";
import Nav from "components/Nav";
import { getUser, logout, request, sendAlert, translate } from "utils/util";
import UserLocation from "./Map";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Home = React.memo(() => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const { setIsLoading, lang, setLang } = useHomeContext();
  const theme = useTheme();
  const { goBack } = navigation;
  const { height, width, top, bottom } = useLayout();
  const styles = useStyleSheet(themedStyles);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalData, setModalData] = useState({});

  const [activeTab, setActiveTab] = useState(0);
  const [data, setData] = useState([]);
  const [user, setUser] = useState<object>({});

  const getData = async () => {
    getUser().then((res) => {
      if (res) setUser(res);
    });
    return true;
    setIsLoading((e: number) => e + 1);
    try {
      let res = await request("orders/courier-order-list", "GET", null, true);
      if (res.hasOwnProperty("success")) setIsLoading((e: number) => e - 1);
      if (!res["success"]) {
        sendAlert(res["message"]);
        logout();
        setLang("en");
        return;
      }
      if (res["data"] && res["data"]["list"]) {
        sendAlert(translate("The list of orders has been updated", lang));
        setData(res["data"]["list"]);
      }
    } catch (error) {
      setIsLoading((e: number) => e - 1);
    }
  };
  useEffect(() => {
    if (isFocused) {
      setTimeout(() => {
        getData();
        getUser().then((res) => {
          if (res) setUser(res);
        });
        AsyncStorage.getItem("lang").then((l) => {
          if (l == "fa") setLang("fa");
        });
      }, 100);
    }
  }, [isFocused]);
  const openAddressOnMap = (label?: any, lat?: any, lng?: any) => {
    const scheme = Platform.select({
      ios: "maps:0,0?q=",
      android: "geo:0,0?q=",
    });
    const latLng = `${lat},${lng}`;
    const url = Platform.select({
      ios: `${scheme}${encodeURIComponent(label)}@${latLng}`,
      android: `${scheme}${latLng}(${encodeURIComponent(label)})`,
    });
    if (url) Linking.openURL(url);
  };
  return (
    <Container style={styles.container} useSafeArea={false}>
      <Header user={user} />
      <Content contentContainerStyle={styles.content}>
        <HStack mh={32} mt={24} mb={32}>
          <UserLocation />
        </HStack>

        {/* <HStack mh={16} mb={16} mt={32}>
          <Text category="h6">{translate("List of orders", lang)}</Text>
          <Text category="callout" status="primary" onPress={getData}>
            {translate("Update the list", lang)}
          </Text>
        </HStack> */}

        <HStack
          mh={16}
          mb={16}
          mt={32}
          style={{ display: "flex", flexDirection: "column" }}
        >
          {data.map((item, i) => {
            return (
              <VStack
                key={i}
                minWidth={288 * (width / 375)}
                level="2"
                ml={16}
                border={16}
                padding={24}
                mb={20}
              >
                <HStack itemsCenter mb={24}>
                  <HStack itemsCenter>
                    <Text marginLeft={4} category="callout">
                      {`${item["address"]["city_name"]} ${item["address"]["full_address"]}`}
                    </Text>
                  </HStack>
                </HStack>
                <Divider
                  style={{
                    width: 272 * (width / 375),
                    backgroundColor: theme["color-basic-900"],
                  }}
                />
                <HStack mt={16}>
                  <Text category="subhead" status="platinum">
                    {translate("Order ID:", lang)} {item["id"]}
                  </Text>
                </HStack>
                <HStack mt={16}>
                  <Text category="subhead" status="platinum">
                    {translate("Name:", lang)} {item["client"]["fullname"]}
                  </Text>
                </HStack>
                <HStack mt={16}>
                  <Text category="subhead" status="platinum">
                    {translate("Phone number:", lang)}{" "}
                    {item["client"]["username"]}
                  </Text>
                </HStack>
                {item["address"]["lat"] && item["address"]["long"] ? (
                  <HStack mt={16}>
                    <Button
                      style={{
                        backgroundColor: "#00D672",
                        width: "100%",
                      }}
                      onPress={() =>
                        openAddressOnMap(
                          item["address"]["full_address"],
                          item["address"]["lat"],
                          item["address"]["long"]
                        )
                      }
                    >
                      <Text>{translate("Routing", lang)}</Text>
                    </Button>
                  </HStack>
                ) : (
                  ""
                )}
                {item["change_status_options"] ? (
                  <HStack mt={16}>
                    <Button
                      style={{
                        width: "100%",
                      }}
                      onPress={() => {
                        setModalVisible(true);
                        setModalData(item);
                      }}
                    >
                      <Text>{translate("Switching", lang)}</Text>
                    </Button>
                  </HStack>
                ) : (
                  ""
                )}
              </VStack>
            );
          })}
        </HStack>
        {/* <Popup
          modalVisible={modalVisible}
          setModalVisible={setModalVisible}
          modalData={modalData}
          setModalData={setModalData}
          getData={getData}
        /> */}
      </Content>
      <Nav />
    </Container>
  );
});

export default Home;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    direction: "rtl",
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
