import { View, Text, FlatList, TouchableOpacity, Animated, Easing, TextInput, Modal } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState, useRef, useEffect } from "react";
import useDebts from "../hooks/useDebt";
import DebtItem from "../components/DebtItem";
import { deleteDebt } from "../services/debtService";
import Toast from "react-native-toast-message";
import { searchDebts as searchDebtsApi } from "../services/debtService";
import { Wallet } from "lucide-react-native";

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState("");
  const { debts, loadDebts } = useDebts();
  const [searchedDebts, setSearchedDebts] = useState([]);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      loadDebts();
    }, [loadDebts])
  );

  useEffect(() => {
    const t = setTimeout(async () => {
      if (!search.trim()) {
        loadDebts();
        return;
      }

      const result = await searchDebtsApi(search);
      setSearchedDebts(result);
    }, 300);

    return () => clearTimeout(t);
  }, [search]);

  const handleEdit = (item) => {
    navigation.navigate("Qo'shish", { debt: item });
  };

  const askDelete = (id) => {
    setSelectedId(id);
    setConfirmVisible(true);

    scaleAnim.setValue(0); // 🔥 reset

    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 180,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      setConfirmVisible(false);
    });
  };

  const confirmDelete = async () => {
    await deleteDebt(selectedId, loadDebts);

    Toast.show({
      type: "success",
      text1: "O‘chirildi",
      text2: "Qarz muvaffaqiyatli o‘chirildi",
    });

    closeModal();
  };

  const total = debts.reduce((sum, item) => sum + Number(item.amount), 0);
  const dataToShow = search.trim() ? searchedDebts : debts;

  return (
    <View style={{ flex: 1, backgroundColor: "#F5F7FB", padding: 16 }}>

      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
        <Text style={{ fontSize: 28, fontWeight: "bold" }}>
          Qarzlar
        </Text>

        <Wallet size={26} color="#4F46E5" style={{ marginLeft: 8 }} />
      </View>

      <TextInput
        placeholder="Ism yoki telefon bo‘yicha qidirish..."
        value={search}
        onChangeText={setSearch}
        style={{
          backgroundColor: "white",
          padding: 16,
          borderRadius: 12,
          marginBottom: 15,
          borderWidth: 1,
          borderColor: "#E5E7EB",
          fontSize: 18
        }}
      />

      <Text style={{ marginBottom: 15, fontSize: 18, fontWeight: "bold" }}>
        Jami qarz: {total.toLocaleString('ru-RU')} so‘m
      </Text>

      {/* ADD BUTTON */}
      <TouchableOpacity
        onPress={() => navigation.navigate("Qo'shish")}
        style={{
          backgroundColor: "#4F46E5",
          padding: 14,
          borderRadius: 12,
          alignItems: "center",
          marginBottom: 15,
        }}
      >
        <Text style={{ color: "white", fontWeight: "600", fontSize: 18 }}>
          + Yangi qarz qo‘shish
        </Text>

      </TouchableOpacity>

      <FlatList
        data={dataToShow}
        keyExtractor={(item) => item.id.toString()}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
        renderItem={({ item }) => (
          <DebtItem
            item={item}
            onDelete={() => askDelete(item.id)}
            onEdit={handleEdit}
          />
        )}
      />

      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
      >
        <View style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
          justifyContent: "center",
          alignItems: "center",
        }}>

          <Animated.View
            style={{
              backgroundColor: "white",
              padding: 20,
              borderRadius: 16,
              width: "80%",
              transform: [{ scale: scaleAnim }],
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 10 }}>
              O‘chirishni tasdiqlaysizmi?
            </Text>

            <Text style={{ color: "#666", marginBottom: 20, fontSize: 18 }}>
              Bu amalni qaytarib bo‘lmaydi!
            </Text>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                onPress={closeModal}
                style={{
                  flex: 1,
                  padding: 10,
                  backgroundColor: "#E5E7EB",
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 18 }}>Yo‘q</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={confirmDelete}
                style={{
                  flex: 1,
                  padding: 10,
                  backgroundColor: "#EF4444",
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white", fontSize: 18 }}>Ha</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

        </View>
      </Modal>
    </View>
  );
}