import { View, Text, TouchableOpacity } from "react-native";
import { CheckCircle, XCircle, HelpCircle } from "lucide-react-native";
import Toast from "react-native-toast-message";

const TelegramToast = ({ text1, text2, type, props }) => {
  const isSuccess = type === "success";
  const isConfirm = type === "confirm";

  return (
    <View style={{
      width: "92%",
      alignSelf: "center",
      backgroundColor: "#1F2937", // Telegram uslubidagi to'q rang
      borderRadius: 16,
      padding: 14,
      flexDirection: "column", // Tugmalar pastda tushishi uchun column
      shadowColor: "#000",
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 8,
      borderLeftWidth: isConfirm ? 4 : 0,
      borderLeftColor: "#4F46E5",
    }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        {isSuccess ? (
          <CheckCircle size={24} color="#22C55E" />
        ) : isConfirm ? (
          <HelpCircle size={24} color="#4F46E5" />
        ) : (
          <XCircle size={24} color="#EF4444" />
        )}

        <View style={{ flex: 1 }}>
          <Text style={{ color: "white", fontSize: 15, fontWeight: "700" }}>
            {text1}
          </Text>
          {!!text2 && (
            <Text style={{ color: "#CBD5E1", fontSize: 13, marginTop: 2 }}>
              {text2}
            </Text>
          )}
        </View>
      </View>

      {/* TASDIQLASH TUGMALARI */}
      {isConfirm && (
        <View style={{ 
          flexDirection: "row", 
          justifyContent: "flex-end", 
          gap: 12, 
          marginTop: 12,
          borderTopWidth: 1,
          borderTopColor: "rgba(255,255,255,0.1)",
          paddingTop: 10
        }}>
          <TouchableOpacity 
            onPress={() => Toast.hide()}
            style={{ paddingHorizontal: 15, paddingVertical: 6 }}
          >
            <Text style={{ color: "#94A3B8", fontWeight: "700" }}>YO'Q</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={() => {
              if (props?.onConfirm) props.onConfirm();
              Toast.hide();
            }}
            style={{ 
              backgroundColor: "#4F46E5", 
              paddingHorizontal: 18, 
              paddingVertical: 6, 
              borderRadius: 8 
            }}
          >
            <Text style={{ color: "white", fontWeight: "700" }}>HA</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const toastConfig = {
  success: (props) => <TelegramToast {...props} type="success" />,
  error: (props) => <TelegramToast {...props} type="error" />,
  confirm: (props) => <TelegramToast {...props} type="confirm" />,
};

export default toastConfig;