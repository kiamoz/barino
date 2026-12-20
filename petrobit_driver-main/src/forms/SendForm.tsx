import React, { useEffect, useRef, useState } from 'react'
import { Formik } from 'formik';
import {
    Layout,
    StyleService,
    useStyleSheet,
    Input,
    Icon,
    Button,
} from '@ui-kitten/components';
import { View } from 'react-native';
import { maskm, p2e } from 'utils/util';
import { NewLoadContext } from 'interfaces/stateData';
import { ScrollView } from 'react-native-gesture-handler';
import { Text } from 'components';
export type Props = {
    newLoad?: any;
    setNewLoad?: any;
};
const SendForm: React.FC<Props> = ({ newLoad, setNewLoad }) => {
    const styles = useStyleSheet(themedStyles);
    const [price, setPrice] = useState('')
    const [inputSelection, setInputSelection] = useState({ start: 0, end: 0 })
    const handleChange = async (e?: any, name?: any) => {
        setPrice(e)
        newLoad[name] = p2e(e);
        if (newLoad['proposedPrice'] && newLoad['amountTonnage']) {
            let p = parseInt(newLoad['proposedPrice'].replace(/,/g, ''));
            let a = parseInt(newLoad['amountTonnage'].replace(/,/g, ''));
            let t = newLoad['tipDriver'] ? parseInt(newLoad['tipDriver'].replace(/,/g, '')) : 0;
            let total = ((p * a) + t);
            newLoad['finalPrice'] = maskm(total.toString());
        }
        setNewLoad(newLoad)
        console.log(newLoad)
    }
    // useEffect(() => {
    //     if (!newLoad['proposedPrice']) {
    //         handleChange('100,000', 'proposedPrice')
    //     }
    // }, [])
    return (
        <>
            <ScrollView
                automaticallyAdjustKeyboardInsets={true}
                contentContainerStyle={{
                    flex: 1,
                    padding: 15
                }}
            >
                <View style={styles.container}>
                    <Input
                        style={styles.input}
                        textAlign={'right'}
                        placeholder="آدرس مبدا"
                        value={newLoad['origin']}
                        onChangeText={(e) => handleChange(e, 'origin')}
                        autoFocus={true}
                    />
                    <Input
                        style={styles.input}
                        textAlign={'right'}
                        value={newLoad['destination']}
                        placeholder="آدرس مقصد"
                        onChangeText={(e) => handleChange(e, 'destination')}
                        autoFocus={true}
                    />
                    <Input
                        style={styles.input}
                        textAlign={'right'}
                        placeholder="قیمت پیشنهادی"
                        value={newLoad['proposedPrice']}
                        onChangeText={(e) => { handleChange(maskm(e), 'proposedPrice') }}
                    />
                    <Input
                        style={styles.input}
                        textAlign={'right'}
                        placeholder="مقدار تن بار"
                        value={newLoad['amountTonnage']}
                        onChangeText={(e) => handleChange(e, 'amountTonnage')}
                        autoFocus={true}
                    />
                    <Input
                        style={styles.input}
                        textAlign={'right'}
                        placeholder="انعام راننده"
                        value={newLoad['tipDriver']}
                        onChangeText={(e) => handleChange(maskm(e), 'tipDriver')}
                        autoFocus={true}
                    />
                </View>
            </ScrollView>
            {
                newLoad['finalPrice'] ? <Text category="h6" center marginTop={10}>مبلغ قابل پرداخت: {newLoad['finalPrice']}</Text> : ''
            }

        </>
    )
}

const themedStyles = StyleService.create({
    container: {
        flex: 1,
        marginTop: 10,
        padding: 5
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
    button: {},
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
});
export default SendForm;

