import { useNavigation } from "@react-navigation/native";
import {
  Button,
  Icon,
  Input,
  Layout,
  StyleService,
  useStyleSheet,
} from "@ui-kitten/components";
import { useLayout } from "hooks";
import * as React from "react";
import { Image, ImageBackground, TouchableOpacity } from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import Images from "assets/images";
import { Text } from "components";
import { Formik } from "formik";
import useToggle from "hooks/useToggle";
import { navigate } from "navigation/RootNavigation";
import { request, sendAlert } from "utils/util";
import * as Yup from "yup";
import { useHomeContext } from "components/MainProvider";

const Signin = React.memo(() => {
  const { setIsLoading, lang, setLang } = useHomeContext();
  const { goBack } = useNavigation();
  const { height, width, top, bottom } = useLayout();
  const styles = useStyleSheet(themedStyles);

  const [show, setShow] = useToggle(false);
  const initialValues = { username: "", password: "" };
  const handleLogin = (values?: any, resetForm?: any) => {
    request("users/sign-in", "POST", values, true).then((res) => {
      setIsLoading((e: number) => e - 1);
      console.log(res);
      if (!res.success) {
        sendAlert(res.message);
        return;
      }
      if (res.data.lang) {
        AsyncStorage.setItem("lang", res.data.lang);
        setLang(res.data.lang);
      }
      if (res.data.token) {
        AsyncStorage.setItem("token", res.data.token);
        resetForm(initialValues);
        navigate("Home");
      }
    });
  };
  AsyncStorage.getItem(`auth`).then((token) => {
    if (token) {
      navigate("Home");
    }
  });
  const validationSchema = Yup.object().shape({
    username: Yup.string().required("Username is required"),
    password: Yup.string().required("Password is required"),
  });
  return (
    <Layout style={styles.container} level="9">
      <ImageBackground
        style={{
          width: width,
          height: height,
          paddingHorizontal: 32,
          paddingTop: 40,
        }}
        source={Images.auth.background_01}
      >
        <Image
          source={Images.logo}
          //@ts-ignore
          style={styles.logo}
        />
        <Text category="h3" center marginBottom={36}>
          Login
        </Text>
        <Formik
          initialValues={initialValues}
          onSubmit={(values, { resetForm }) => {
            handleLogin(values, resetForm);
          }}
          validationSchema={validationSchema}
        >
          {({
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
            touched,
          }) => (
            <>
              <Input
                style={styles.input}
                textAlign={"right"}
                placeholder="Username"
                onChangeText={handleChange("username")}
                onBlur={handleBlur("username")}
                value={values.username}
              />
              {errors.username && touched.username && (
                <Text style={{ color: "red" }}>{errors.username}</Text>
              )}
              <Input
                style={styles.input}
                textAlign={"right"}
                placeholder="Password"
                secureTextEntry={!show}
                accessoryRight={
                  <TouchableOpacity onPress={setShow}>
                    <Icon
                      pack="assets"
                      name={show ? "eye" : "eye_close"}
                      style={styles.icon}
                    />
                  </TouchableOpacity>
                }
                onChangeText={handleChange("password")}
                onBlur={handleBlur("password")}
                value={values.password}
              />
              {errors.password && touched.password && (
                <Text style={{ color: "red" }}>{errors.password}</Text>
              )}
              <Button
                children={"Login"}
                style={styles.button}
                onPress={() => handleSubmit()}
                accessoryLeft={<Icon pack="assets" name="caret_left" />}
              />
            </>
          )}
        </Formik>
      </ImageBackground>
      {/* <HStack style={styles.bottom}>
        <Text category="callout" status="primary" >فراموشی کلمه عبور</Text>
        <Text category="callout" status="primary" onPress={() => navigate('Signup')}>
          ثبت نام
        </Text>
      </HStack> */}
    </Layout>
  );
});

export default Signin;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    direction: "ltr",
  },
  logo: {
    width: 48,
    height: 48,
    alignSelf: "center",
    marginBottom: 20,
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: "text-placeholder-color",
  },
  input: {
    // marginTop: 32,
    marginTop: 24,
  },
  button: {
    marginTop: 24,
  },
  buttonSubmit: {
    width: "100%",
    justifyContent: "space-between",
  },
  bottom: {
    position: "absolute",
    zIndex: 1000,
    bottom: 32,
    left: 32,
    right: 32,
  },
});
