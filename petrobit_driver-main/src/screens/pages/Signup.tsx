import * as React from 'react';
import { View, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useLayout } from 'hooks';
import {
  Layout,
  StyleService,
  useStyleSheet,
  useTheme,
  TopNavigation,
  Input,
  Icon,
  Button,
  CheckBox,
} from '@ui-kitten/components';

import { Container, Content, Text, NavigationAction, HStack } from 'components';
import Images from 'assets/images';
import { navigate } from 'navigation/RootNavigation';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Signup = React.memo(() => {
  const styles = useStyleSheet(themedStyles);
  const [activeTab, setActiveTab] = React.useState(1);
  const [activeTerm, setActiveTerm] = React.useState(false);
  AsyncStorage.getItem(`auth`).then(token => {
    if (token) {
      navigate('Home')
    }
  })
  return (
    <Container style={styles.container}>
      <TopNavigation
        accessoryRight={
          <Image
            source={Images.logo}
            //@ts-ignore
            style={styles.logo}
          />
        }
        accessoryLeft={
          <NavigationAction
            icon="arrow_left"
            status="light-salmon"
            size="giant"
          />
        }
      />

      <Content contentContainerStyle={styles.content}>
        <Text
          category="h1"
          center={true}
        >
          ثبت نام
        </Text>
        <HStack justify="flex-end" mt={40} mb={32}>
          <Text
            marginRight={16}
            uppercase
            category="h6"
            opacity={activeTab == 0 ? 1 : 0.5}
            onPress={() => {
              setActiveTab(0);
            }}>
            حقیقی
          </Text>
          <Text
            uppercase
            category="h6"
            opacity={activeTab == 1 ? 1 : 0.5}
            onPress={() => {
              setActiveTab(1);
            }}>
            حقوقی
          </Text>
        </HStack>
        {activeTab === 1 ? (
          <View>
            <Layout level="8" style={styles.layout}>
              <Input
                placeholder="Username"
                style={styles.input}
                accessoryLeft={<Icon pack="assets" name="user" />}
              />
              <Input
                placeholder="Password"
                style={styles.input}
                accessoryLeft={<Icon pack="assets" name="lock" />}
              />
              <Button children={'ثبت نام'} style={styles.signup} />
            </Layout>
          </View>
        ) : (
          <View>
            <Layout level="8" style={styles.layout}>
              <Input
                placeholder="Username"
                style={styles.input}
                accessoryLeft={<Icon pack="assets" name="user" />}
              />
              <Input
                placeholder="Your email"
                style={styles.input}
                accessoryLeft={<Icon pack="assets" name="email" />}
              />
              <Input
                placeholder="Password"
                style={styles.input}
                accessoryLeft={<Icon pack="assets" name="lock" />}
              />
              <Input
                placeholder="Re Password"
                accessoryLeft={<Icon pack="assets" name="lock" />}
              />
              <Button children={'ثبت نام'} style={styles.signup} />
            </Layout>
          </View>
        )}

      </Content>
      <HStack style={styles.bottom}>
        <Text category="callout" center={true} status="primary" onPress={() => navigate('Signin')}>
          ورود
        </Text>
      </HStack>
    </Container>
  );
});

export default Signup;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  logo: {
    width: 48,
    height: 48,
    marginRight: 16,
  },
  content: {
    marginHorizontal: 24,
  },
  layout: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 32,
  },
  input: {
    marginBottom: 24,
  },
  signup: {
    marginTop: 32,
  },
  buttonGG: {
    flex: 1,
    marginLeft: 16,
  },
  buttonFb: {
    flex: 1,
  },
  bottom: {
    display: 'flex',
    justifyContent: 'center',
    position: 'absolute',
    zIndex: 1000,
    bottom: 32,
    left: '25%',
    right: '25%',
  },
});
