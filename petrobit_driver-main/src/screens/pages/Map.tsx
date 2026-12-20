import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { Button, useStyleSheet } from "@ui-kitten/components";
import io from "socket.io-client";
import jwt_decode from "jwt-decode";
import {
  Container,
  Content,
  Text,
  NavigationAction,
  HStack,
  VStack,
} from "components";
import Header from "components/Header";
import Nav from "components/Nav";
import { request, translate } from "utils/util";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useHomeContext } from "components/MainProvider";
const socketConnection = async (clinet_id: any, order_id: any, msg: any) => {
  let token = await AsyncStorage.getItem("token");
  if (!token) return;
  const _token: any = jwt_decode(token);
  msg = `${_token["fullname"]}|${msg}`;
  const res = await request(
    `http://petrobitsocket.avishost.com:7878/api?clinet_id=${clinet_id}&order_id=${_token["user_id"]}&msg=${msg}`,
    "get"
  );
  // const socket = io("http://135.181.180.45:5959/", {
  //   reconnectionDelayMax: 10000,
  // });

  // socket.on("connect_error", (err) => {
  //   console.log(`connect_error due to ${err.message}`);
  // });

  // socket.on("connect", () => {
  //   console.log("user connect");
  //   socket.emit("sendOrder", [clinet_id, order_id, msg]);
  // });
};
const LOCATION_TRACKING = "location-tracking";

var l1;
var l2;

function UserLocation() {
  const { lang } = useHomeContext();
  const styles = useStyleSheet(themedStyles);
  const [locationStarted, setLocationStarted] = React.useState(false);

  const startLocationTracking = async () => {
    await Location.startLocationUpdatesAsync(LOCATION_TRACKING, {
      accuracy: Location.Accuracy.Highest,
      timeInterval: 1000,
      distanceInterval: 0,
      foregroundService: {
        notificationTitle: "Location Updates",
        notificationBody: "This app is using your location in the background.",
        notificationColor: "#FFD700",
      },
    });
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(
      LOCATION_TRACKING
    );
    setLocationStarted(hasStarted);
    console.log("tracking started?", hasStarted);
  };

  React.useEffect(() => {
    const config = async () => {
      let resf = await Location.requestForegroundPermissionsAsync();
      if (resf.status != "granted") {
        console.log("Permission to access location was denied");
      } else {
        console.log("Permission to access location granted");
      }
    };

    config();
  }, []);

  const startLocation = () => {
    startLocationTracking();
  };

  const stopLocation = () => {
    console.log("stop");
    setLocationStarted(false);
    TaskManager.isTaskRegisteredAsync(LOCATION_TRACKING).then((tracking) => {
      if (tracking) {
        Location.stopLocationUpdatesAsync(LOCATION_TRACKING);
      }
    });
  };
  useEffect(() => {
    if (!locationStarted) stopLocation();
  }, []);

  return (
    <View style={{ width: "100%" }}>
      {locationStarted ? (
        <Button
          style={{ backgroundColor: "#FF7874", width: "100%" }}
          onPress={stopLocation}
        >
          <Text style={styles.btnText}>
            {translate("End of live broadcast", lang)}
          </Text>
        </Button>
      ) : (
        <Button
          style={{ backgroundColor: "#00D672", width: "100%" }}
          onPress={startLocation}
        >
          <Text style={styles.btnText}>
            {translate("Start live streaming", lang)}
          </Text>
        </Button>
      )}
    </View>
  );
}
const themedStyles = StyleSheet.create({
  btnText: {
    fontSize: 20,
    backgroundColor: "green",
    color: "white",
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 5,
    marginTop: 10,
  },
  container: {
    flex: 1,
  },
  button: {
    // margin: 20,
    // backgroundColor: "#00D672",
  },
  button2: {
    borderRadius: 0,
    backgroundColor: "#00D672",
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

//

TaskManager.defineTask(LOCATION_TRACKING, async ({ data, error }) => {
  if (error) {
    console.log("LOCATION_TRACKING task ERROR:", error);
    return;
  }
  if (data && "locations" in data) {
    const locations: any = data["locations"];
    let lat = locations[0].coords.latitude;
    let long = locations[0].coords.longitude;

    l1 = lat;
    l2 = long;
    let msg = `${lat},${long}`;
    console.log(msg);
    socketConnection(1, 1, msg);
    console.log(msg);
  }
});

export default UserLocation;
