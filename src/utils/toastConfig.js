import { Text, View } from "react-native";

const toastConfig = {
    success: (props) => (
      <View style={{
        minHeight: 80,
        width: "90%",
        backgroundColor: "#ECFDF5",
        borderRadius: 12,
        padding: 12,
        justifyContent: "center",
      }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: "#065F46" }}>
          {props.text1}
        </Text>
        {props.text2 && (
          <Text style={{ fontSize: 16, color: "#065F46" }}>
            {props.text2}
          </Text>
        )}
      </View>
    ),
  
    error: (props) => (
      <View style={{
        minHeight: 80,
        width: "90%",
        backgroundColor: "#FEF2F2",
        borderRadius: 12,
        padding: 12,
        justifyContent: "center",
      }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: "#991B1B" }}>
          {props.text1}
        </Text>
        {props.text2 && (
          <Text style={{ fontSize: 16, color: "#991B1B" }}>
            {props.text2}
          </Text>
        )}
      </View>
    ),
  };
  
  export default toastConfig;