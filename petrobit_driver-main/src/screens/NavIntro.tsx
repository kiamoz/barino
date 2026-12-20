import * as React from "react";
import { FlatList } from "react-native";
import { NavigationProp, useNavigation } from "@react-navigation/native";

import {
  StyleService,
  useStyleSheet,
  TopNavigation,
  Button,
} from "@ui-kitten/components";

import { Container, NavigationAction } from "components";
import { NavList } from "navigation/navigation-types";
import Loader from "components/Loader";

interface ButtonProps {
  name: string;
  navigate: keyof NavList;
}

const NavIntro = React.memo(() => {
  const { navigate } = useNavigation<NavigationProp<NavList>>();

  const styles = useStyleSheet(themedStyles);

  const data: ButtonProps[] = [
    { name: "Signin", navigate: "Signin" },
    { name: "Signup", navigate: "Signup" },
    { name: "Home", navigate: "Home" },
    { name: "Map", navigate: "Map" },
    { name: "Profile", navigate: "Profile" },
  ];

  return (
    <Container style={styles.container}>
      <TopNavigation title={"Authentication"} />
      <FlatList
        data={data}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => {
          return (
            <Button
              status="primary"
              children={item.name}
              style={styles.button}
              onPress={() => {
                navigate(item.navigate);
              }}
            />
          );
        }}
      />
    </Container>
  );
});

export default NavIntro;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    paddingBottom: 0,
  },
  content: {
    paddingHorizontal: 24,
  },
  button: {
    marginBottom: 16,
  },
});
