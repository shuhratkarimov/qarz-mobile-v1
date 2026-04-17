import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect } from "react";
import { initDB } from "./src/db/database";
import Toast from "react-native-toast-message";
import HomeScreen from "./src/screens/HomeScreen";
import AddDebtScreen from "./src/screens/AddDebtScreen";
const Stack = createNativeStackNavigator();
import toastConfig from "./src/utils/toast-conf"
import ArchiveScreen from "./src/screens/ArchiveScreen";
export default function App() {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false, // Barcha sahifalarda tepa qismni yashirish
            animation: "none", // Sahifalar almashganda chiroyli o'tish
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
          />
          <Stack.Screen
            name="Archive"
            component={ArchiveScreen}
          />
          <Stack.Screen
            name="Qo'shish"
            component={AddDebtScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <Toast
        config={toastConfig}
        position="top"
        topOffset={50}
        visibilityTime={2000}
        autoHide={true}
      />
    </>
  );
}