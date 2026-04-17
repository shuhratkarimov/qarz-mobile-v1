import { View, Text, FlatList, TouchableOpacity, TextInput, Modal, StatusBar, Platform, Image } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCallback, useState, useEffect } from "react";
import useDebts from "../hooks/useDebt";
import DebtItem from "../components/DebtItem";
import { searchDebts as searchDebtsApi, exportToExcel, importFromExcel, archiveDebt, saveImportedData } from "../services/debtService";
import { Download, Upload, Plus, Search, Inbox, X } from "lucide-react-native";
import Toast from "react-native-toast-message";

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState("");
  const { debts, loadDebts } = useDebts();
  const [searchedDebts, setSearchedDebts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);

  const renderItem = useCallback(({ item }) => (
    <DebtItem
      item={item}
      isSelectMode={isSelectMode}
      isSelected={selectedIds.includes(item.id)}
      onSelect={handleSelect}
      // onDelete ni o'zgartiramiz: arxivlashdan keyin ro'yxatni yangilash uchun callback beramiz
      onDelete={async (id) => {
        await archiveDebt(id);
        loadDebts(); // Ro'yxatni qayta yuklash
      }}
      onEdit={handleEdit}
    />
  ), [isSelectMode, selectedIds, loadDebts]); // loadDebts ni dependencyga qo'shing

  useFocusEffect(
    useCallback(() => {
      const task = setTimeout(() => {
        loadDebts();
      }, 0); // UI thread bo‘shab keyin ishlaydi

      return () => clearTimeout(task);
    }, [])
  );

  useEffect(() => {
    let active = true;

    const t = setTimeout(async () => {
      if (!search.trim()) {
        loadDebts();
        return;
      }

      const result = await searchDebtsApi(search);
      if (active) setSearchedDebts(result);
    }, 400); // 300 → 400 yaxshiroq

    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [search]);

  useEffect(() => {
    setSelectedIds([]);
    setIsSelectMode(false);
  }, [activeList]);

  const handleExport = () => {
    if (debts.length === 0) {
      Toast.show({ type: "error", text1: "Eksport uchun ma'lumot yo'q" });
      return;
    }

    Toast.show({
      type: 'confirm',
      text1: "Eksport qilinsinmi?",
      text2: "Barcha faol qarzlar Excel fayliga yuklanadi.",
      position: 'bottom',
      autoHide: false,
      bottomOffset: 40,
      props: {
        onConfirm: async () => {
          Toast.hide();
          await exportToExcel(debts);
        }
      }
    });
  };

  const handleImport = async () => {
    // 1-bosqich: Fayl tanlashni boshlash
    const data = await importFromExcel();

    if (data && data.length > 0) {
      // 2-bosqich: Fayl o'qilgandan keyin tasdiqlash
      Toast.show({
        type: 'confirm',
        text1: "Ma'lumotlar tayyor",
        text2: `Faylda ${data.length} ta qarz topildi. Bazaga qo'shilsinmi?`,
        position: 'bottom',
        autoHide: false,
        bottomOffset: 40,
        props: {
          onConfirm: async () => {
            Toast.hide();
            const success = await saveImportedData(data, loadDebts);

            if (success) {
              setTimeout(() => {
                Toast.show({
                  type: "success",
                  text1: "Muvaffaqiyatli",
                  text2: `${data.length} ta ma'lumot import qilindi!`
                });
              }, 500);
            }
          }
        }
      });
    }
  };

  const handleSelect = (id) => {
    setIsSelectMode(true);
    setSelectedIds(prev => {
      const newIds = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      if (newIds.length === 0) setIsSelectMode(false);
      return newIds;
    });
  };

  const handleEdit = (item) => {
    navigation.navigate("Qo'shish", { debt: item });
  };

  const handleBulkArchive = () => {
    if (selectedIds.length === 0) return;

    Toast.show({
      type: 'confirm',
      text1: "Tanlanganlarni arxivlash?",
      text2: `${selectedIds.length} ta qarz arxivga ko'chiriladi.`,
      position: 'bottom',
      autoHide: false,
      props: {
        onConfirm: async () => {
          // Har birini arxivlash
          for (const id of selectedIds) {
            await archiveDebt(id);
          }
          Toast.hide();
          setSelectedIds([]);
          setIsSelectMode(false);
          loadDebts(); // Ro'yxatni yangilash

          Toast.show({
            type: 'success',
            text1: "Muvaffaqiyatli",
            text2: "Barcha tanlanganlar arxivlandi."
          });
        }
      }
    });
  };

  const activeList = search.trim() ? searchedDebts : debts;
  const isAllSelected =
    activeList.length > 0 &&
    selectedIds.length === activeList.length;

  const handleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
      setIsSelectMode(false);
    } else {
      setSelectedIds(activeList.map(i => i.id));
      setIsSelectMode(true);
    }
  };

  const total = debts.reduce((sum, item) => sum + Number(item.amount), 0);
  const count = debts.length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar barStyle="dark-content" backgroundColor="white" translucent />

      {/* COMPACT HEADER */}
      <View style={{
        backgroundColor: "white",
        paddingHorizontal: 20,
        paddingVertical: 15,
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 15,
        borderBottomWidth: 1,
        borderColor: "#F1F5F9"
      }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
            <Image
              source={require("../../assets/icon.png")} // pathni to‘g‘ri qil
              style={{ width: 35, height: 35, resizeMode: "contain", borderRadius: 10 }}
            />

            <Text style={{ fontSize: 22, fontWeight: "800", color: "orange" }}>
              e
            </Text>

            <Text style={{ fontSize: 22, fontWeight: "800", color: "#1E293B" }}>
              Qarz
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity onPress={() => navigation.navigate("Archive")} style={styles.headerActionBtn}>
              <Inbox size={22} color="#64748B" />
            </TouchableOpacity>

            {/* O'ZGARTIRILGAN TUGMALAR */}
            <TouchableOpacity onPress={handleImport} style={styles.headerActionBtn}>
              <Upload size={22} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity onPress={handleExport} style={styles.headerActionBtn}>
              <Download size={22} color="#64748B" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* STATS & SEARCH SECTION */}
      <View style={{ padding: 20, backgroundColor: "white", borderBottomLeftRadius: 25, borderBottomRightRadius: 25, elevation: 2, marginBottom: 10 }}>
        <View style={{ marginBottom: 15 }}>
          <Text style={{ color: "#94A3B8", fontSize: 16, fontWeight: "700", letterSpacing: 0.5 }}>UMUMIY QARZ</Text>
          <Text style={{ fontSize: 28, fontWeight: "900", color: "green" }}>
            {total.toLocaleString('ru-RU')} <Text style={{ fontSize: 16, fontWeight: "600" }}>UZS</Text>
          </Text>
          <Text style={{ marginTop: 4, fontSize: 16, color: "#94A3B8", fontWeight: "600" }}>
            {count} ta qarzdor
          </Text>
        </View>

        <View style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F1F5F9",
          borderRadius: 12,
          paddingHorizontal: 12,
          height: 45
        }}>
          <Search size={18} color="#94A3B8" />
          <TextInput
            placeholder="Mijoz ismi yoki tel..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#94A3B8"
            style={{ flex: 1, marginLeft: 8, fontSize: 15, color: "#1E293B" }}
          />
        </View>
      </View>

      <FlatList
        data={activeList}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        removeClippedSubviews={true}
      />

      {/* FLOATING ACTION BUTTON */}
      <TouchableOpacity
        onPress={() => navigation.navigate("Qo'shish")}
        activeOpacity={0.9}
        style={{
          position: "absolute",
          right: 25,
          bottom: 30,
          backgroundColor: "#4F46E5",
          width: 56,
          height: 56,
          borderRadius: 28,
          justifyContent: "center",
          alignItems: "center",
          elevation: 3
        }}
      >
        <Plus size={28} color="white" />
      </TouchableOpacity>
      {/* BULK ACTIONS BAR */}
      {isSelectMode && (
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#4F46E5",
          marginHorizontal: 20,
          paddingVertical: 12,
          paddingHorizontal: 15,
          borderRadius: 15,
          marginBottom: 10,
          elevation: 4
        }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity
              onPress={() => {
                setSelectedIds([]);
                setIsSelectMode(false);
              }}
              style={{ padding: 4 }}
            >
              <X size={20} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSelectAll}>
              <Text style={{ color: "white", fontWeight: "700" }}>
                {isAllSelected ? "Bekor" : "Hammasi"}
              </Text>
            </TouchableOpacity>
            <Text style={{ color: "white", fontWeight: "700", fontSize: 16 }}>
              {selectedIds.length} ta tanlandi
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleBulkArchive}
            style={{
              backgroundColor: "rgba(255,255,255,0.2)",
              paddingHorizontal: 15,
              paddingVertical: 8,
              borderRadius: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 8
            }}
          >
            <Inbox size={18} color="white" />
            <Text style={{ color: "white", fontWeight: "700" }}>Arxivlash</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = {
  headerActionBtn: {
    padding: 8,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0"
  },
  modalBtnSec: { flex: 1, padding: 12, backgroundColor: "#F1F5F9", borderRadius: 10, alignItems: "center" },
  modalBtnPrim: { flex: 1, padding: 12, backgroundColor: "#EF4444", borderRadius: 10, alignItems: "center" }
};