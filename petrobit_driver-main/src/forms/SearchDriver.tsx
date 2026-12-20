import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import {
    Button,
    Icon,
    StyleService,
    useStyleSheet,
} from '@ui-kitten/components';
import { Text } from 'components';
import {
    Animated,
    StyleSheet,
    SafeAreaView,
} from 'react-native';

import { navigate } from 'navigation/RootNavigation';
export type Props = {
    newLoad?: any;
};
const SearchDriver: React.FC<Props> = ({ newLoad }) => {
    const styles = useStyleSheet(themedStyles);
    const [fadeAnim, setFadeAnim] = useState(new Animated.Value(1));
    const [findDriver, setFindDrievr] = useState(false);
    const [showPdf, setShowPdf] = useState('');
    const fadeIn = () => {
        // Will change fadeAnim value to 1 in 5 seconds
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
        }).start();
    };

    const fadeOut = () => {
        // Will change fadeAnim value to 0 in 3 seconds
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
        }).start();
        setTimeout(() => {
            fadeIn()
        }, 1000)
    };
    const handleAnimate = (counter = 10) => {
        fadeOut()
        let intervalId = setInterval(() => {
            counter = counter - 1;
            fadeOut()
            setFindDrievr(false)
            if (counter === 0) {
                clearInterval(intervalId);
                setFindDrievr(true)
            }
        }, 2000)
    }
    useEffect(() => {
        handleAnimate()
    }, [])
    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.container}>

                {
                    !findDriver ?
                        <Animated.View
                            style={[
                                {
                                    opacity: fadeAnim,
                                },
                            ]}>
                            <Text center category='h2' >در حال جستجو راننده ...</Text>
                        </Animated.View> :
                        <View>
                            <Text center category='h4' >راننده امید علیپور بار را قبول کرد</Text>
                            <View style={{ display: 'flex', flexDirection: 'row' }}>
                                <Button
                                    children={'صدور بارنامه'}
                                    style={styles.button}
                                    onPress={() => {
                                        navigate('Pdf')
                                    }}
                                    accessoryLeft={<Icon pack="assets" name="caret_right" />}
                                />
                                <Button
                                    children={'اتمام'}
                                    style={styles.button}
                                    onPress={() => {
                                        console.log(newLoad)
                                        navigate('Home')
                                    }}
                                    accessoryLeft={<Icon pack="assets" name="caret_right" />}
                                />
                            </View>
                        </View>
                }


            </SafeAreaView>

        </View>
    )
}
const themedStyles = StyleService.create({
    container: {
        flex: 1,
        marginTop: 20,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        width: 48,
        height: 48,
        alignSelf: 'center',
        marginBottom: 20,
    },
    icon: {
        width: 20,
        height: 20,
        tintColor: 'text-placeholder-color',
    },
    input: {
        // marginTop: 32,
        marginBottom: 24,
    },
    button: {
        width: '40%',
        display: 'flex',
        margin: 10
    },
    buttonSubmit: {
        width: '100%',
        justifyContent: 'space-between',
    },
    bottom: {
        position: 'absolute',
        zIndex: 1000,
        bottom: 32,
        left: 32,
        right: 32,
    },
    fadingContainer: {
        padding: 20,
        backgroundColor: 'powderblue',
    },
    fadingText: {
        fontSize: 28,
    },
    buttonRow: {
        flexBasis: 100,
        justifyContent: 'space-evenly',
        marginVertical: 16,
    },
});

export default SearchDriver;