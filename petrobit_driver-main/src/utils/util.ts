import { navigate } from "navigation/RootNavigation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-root-toast";
import jwt_decode from "jwt-decode";
import fa from "../../fa.json";
export function request(
  url: any,
  method: any,
  data?: any,
  api_domain?: any
): Promise<any> {
  return new Promise((resolve, reject) => {
    AsyncStorage.getItem("token").then((user_token) => {
      var myHeaders = new Headers();
      if (user_token) {
        myHeaders.append("Authorization", `Bearer ${user_token}`);
      }
      myHeaders.append("Content-Type", "application/json");
      var requestOptions = {
        method: method,
        body: check_data(data),
        redirect: "follow",
        headers: myHeaders,
      };

      if (api_domain) url = `https://petrobitapi.avishost.com/v1/${url}`;
      fetch(`${url}`, requestOptions)
        .then((response) => response.json())
        .then((result) => {
          resolve(result);
        })
        .catch((error) => {
          console.log("error", error);
          reject();
        });
    });
  });
}
export const check_data = (data?: any) => {
  if (!data) return data;
  for (const key in data) {
    if (data[key] === undefined) data[key] = "";
  }
  return JSON.stringify(data);
};
export const sendAlert = (msg: any) => {
  let toast = Toast.show(msg, {
    duration: Toast.durations.LONG,
    position: Toast.positions.TOP,
    shadow: true,
    animation: true,
    hideOnPress: true,
  });
  setTimeout(function hideToast() {
    Toast.hide(toast);
  }, 5000);
};
export function setStorage(name: any, value: any) {
  AsyncStorage.setItem(name, JSON.stringify(value));
}

export const checkExprireToken = async (name: any, setAuth?: any) => {
  let token = await AsyncStorage.getItem(`${name}`);
  if (!token) {
    logout();
    return;
  }
  const _token: any = jwt_decode(token);

  let date = new Date(_token["expire"]).getTime();
  var date2 = new Date().getTime();
  if (date <= date2) {
    logout();
    return;
  }
  // var date = new Date();
  // if (token && parseInt(token) <= date.getTime()) {
  //   AsyncStorage.removeItem(name);
  //   AsyncStorage.removeItem(`exprire_${name}`);
  //   navigate("Signin");
  //   return;
  // }
  // if (!token) {
  //   navigate("Signin");
  // }
};
export function logout() {
  AsyncStorage.removeItem("token");
  AsyncStorage.removeItem("lang");
  navigate("Signin");
}
export function deg2rad(degrees: any) {
  var pi = Math.PI;
  return degrees * (pi / 180);
}
export function rad2deg(radians: any) {
  var pi = Math.PI;
  return radians * (180 / pi);
}
export function distance(
  $lat1: any,
  $lon1: any,
  $lat2: any,
  $lon2: any,
  $unit: any
) {
  if (!$unit) $unit = "K";
  let $theta = $lon1 - $lon2;
  let $dist =
    Math.sin(deg2rad($lat1)) * Math.sin(deg2rad($lat2)) +
    Math.cos(deg2rad($lat1)) *
      Math.cos(deg2rad($lat2)) *
      Math.cos(deg2rad($theta));
  $dist = Math.acos($dist);
  $dist = rad2deg($dist);
  let miles = $dist * 60 * 1.1515;
  $unit = $unit.toUpperCase();
  if ($unit == "K") {
    miles = miles * 1.609344;
    miles = Math.round((miles + Number.EPSILON) * 1000) / 1000;
    let m = miles.toString();
    let ex = miles.toString().split(".");
    if (miles > 1) {
      m = `${Math.round((miles + Number.EPSILON) * 10) / 10} کیلومتر`;
    } else {
      m = `${ex[1]} متر`;
    }
    return m;
  } else if ($unit == "N") {
    return miles * 0.8684;
  } else {
    return miles;
  }
}
export function numberFormat(price: any) {
  let formattedPrice = price
    ? p2e(price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","))
    : "";
  return formattedPrice;
}
export const p2e = (s: any) =>
  s.replace(/[۰-۹]/g, (d: any) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

export function maskm(e: any) {
  let val = e;
  val = p2e(val).replace(/\D/g, "");
  val = val.replace(/,/g, "");
  e = numberFormat(val);
  return e;
}
export const getUser = async () => {
  let token = await AsyncStorage.getItem("token");
  if (!token) {
    return;
  }
  const _token: any = jwt_decode(token);
  return _token;
};

export const translate = (str: string, lang?: any): string => {
  if (!lang || lang != "fa") return str;
  if (str in fa) return fa[str];
  else return str;
};
