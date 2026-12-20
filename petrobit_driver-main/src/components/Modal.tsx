import { Button, Card, Modal } from "@ui-kitten/components";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Divider, RadioButton } from "react-native-paper";
import { request, sendAlert, translate } from "utils/util";
import HStack from "./HStack";
import { useHomeContext } from "./MainProvider";
import Text from "./Text";
const Popup = (props: {
  modalVisible: any;
  setModalVisible: any;
  modalData: any;
  setModalData: any;
  getData: any;
}) => {
  const { modalVisible, setModalVisible, modalData, setModalData, getData } =
    props;
  const { setIsLoading, lang } = useHomeContext();
  const [status, setStatus] = React.useState(0);
  const [error, setError] = React.useState("");
  const close = () => {
    setModalVisible(false);
    setModalData({});
    setStatus(0);
    setError("");
  };
  const sendStatus = () => {
    if (!status) {
      setError(translate("Select status", lang));
      return;
    }
    let data = {
      change_status_list: [
        {
          order_id: modalData["id"],
          status_id: status,
        },
      ],
    };
    setIsLoading((e: number) => e + 1);
    request("orders/courier-change-status", "PUT", data, true).then((res) => {
      setIsLoading((e: number) => e - 1);
      if (res["success"]) {
        sendAlert(res["message"]);
        close();
        getData();
      } else {
        sendAlert(translate("An error occurred. Please try again.", lang));
      }
    });
  };
  return (
    <View>
      <Modal
        visible={modalVisible}
        backdropStyle={styles.backdrop}
        onBackdropPress={() => close()}
        style={{ width: "90%" }}
      >
        <Card disabled={true}>
          <HStack mb={5} mt={5}>
            <Text category="h6">
              {translate("Change order status:", lang)} {modalData["id"]}
            </Text>
            <Text category="callout" status="danger" onPress={() => close()}>
              𝗫
            </Text>
          </HStack>
          <Divider />
          <RadioButton.Group
            onValueChange={(e) => {
              setStatus(e);
              setError("");
            }}
            value={status}
          >
            {modalData["change_status_options"]
              ? modalData["change_status_options"].map((item: any) => (
                  <RadioButton.Item
                    style={{ flexDirection: "row-reverse" }}
                    label={item["name"]}
                    value={item["id"]}
                  ></RadioButton.Item>
                ))
              : ""}
          </RadioButton.Group>
          {error ? (
            <HStack mb={5} mt={5}>
              <Text category="h6" status="danger">
                {error}
              </Text>
            </HStack>
          ) : (
            ""
          )}

          <Button
            style={{
              width: "100%",
            }}
            onPress={sendStatus}
          >
            <Text>{translate("Save status", lang)}</Text>
          </Button>
        </Card>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 192,
  },
  backdrop: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
});

export default Popup;
