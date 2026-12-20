import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
export default function Loader() {
  return (
    <View style={styles.container}>
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    position: "absolute",
    zIndex: 99999,
    height: "100%",
    width: "100%",
  },
  loader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 20,
    borderRadius: 10,
  },
});
