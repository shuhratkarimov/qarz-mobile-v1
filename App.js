import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { initDB } from "./src/db/database";
import Toast from "react-native-toast-message";
import HomeScreen from "./src/screens/HomeScreen";
import AddDebtScreen from "./src/screens/AddDebtScreen";
import { Home, ArrowLeft } from "lucide-react-native";
import { View, Text, TouchableOpacity, Image } from "react-native";
const Stack = createNativeStackNavigator();
import toastConfig from "./src/utils/toastConfig";

export default function App() {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerTitleAlign: "center",
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen
            name="Asosiy sahifa"
            component={HomeScreen}
            options={{
              headerTitle: () => (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  {/* Logo rasmi */}
                  <Image
                    source={require("./assets/icon.png")} // Logongiz manzili
                    style={{ width: 32, height: 32, borderRadius: 8 }}
                    resizeMode="contain"
                  />
                  <Text style={{ fontSize: 20, fontWeight: "800", color: "#1E293B", letterSpacing: -0.5 }}>
                    Asosiy sahifa
                  </Text>
                </View>
              ),
            }}
          />
          <Stack.Screen
            name="Qo'shish"
            component={AddDebtScreen}
            options={({ navigation }) => ({
              headerLeft: () => (
                <TouchableOpacity
                  onPress={() => navigation.goBack()}
                  style={{ marginLeft: 10 }}
                >
                  <ArrowLeft size={22} color="#111" />
                </TouchableOpacity>
              ),
            })}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <Toast config={toastConfig} />
    </>
  );
}