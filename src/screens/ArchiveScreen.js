import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState, useEffect } from "react";
import {
  getArchivedDebts,
  restoreDebt,
  deleteDebtForever,
  searchArchivedDebts
} from "../services/debtService";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  TextInput,
  StyleSheet
} from "react-native";
import Toast from "react-native-toast-message";

import {
  ArchiveRestore,
  Trash2,
  ChevronLeft,
  Inbox,
  Search,
  CheckCircle2
} from "lucide-react-native";

export default function ArchiveScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);

  const load = async () => {
    const res = await getArchivedDebts();
    setData(res || []);
  };

  useFocusEffect(
    useCallback(() => {
      if (searchQuery === "") load();
    }, [searchQuery])
  );

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim() !== "") {
        const results = await searchArchivedDebts(searchQuery);
        setData(results);
      } else {
        load();
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const toggleSelect = (id) => {
    if (selected.includes(id)) {
      const newList = selected.filter(i => i !== id);
      setSelected(newList);
      if (newList.length === 0) setIsSelectMode(false);
    } else {
      setSelected([...selected, id]);
    }
  };

  const bulkRestore = () => {
    if (selected.length === 0) return;

    Toast.show({
      type: 'confirm',
      text1: "Ommaviy tiklash",
      text2: `${selected.length} ta qarzni faol ro'yxatga qaytarasizmi?`,
      position: 'bottom',
      autoHide: false,
      bottomOffset: 40,
      props: {
        onConfirm: async () => {
          for (let id of selected) {
            await restoreDebt(id);
          }
          Toast.hide();
          setSelected([]);
          setIsSelectMode(false);
          load();
          setTimeout(() => {
            Toast.show({ type: 'success', text1: "Ma'lumotlar tiklandi" });
          }, 500);
        }
      }
    });
  };

  const bulkDelete = () => {
    if (selected.length === 0) return;

    Toast.show({
      type: 'confirm',
      text1: "Hammasini o'chirish",
      text2: `${selected.length} ta ma'lumot butunlay o'chiriladi. Tiklab bo'lmaydi!`,
      position: 'bottom',
      autoHide: false,
      bottomOffset: 40,
      props: {
        onConfirm: async () => {
          for (let id of selected) {
            await deleteDebtForever(id);
          }
          Toast.hide();
          setSelected([]);
          setIsSelectMode(false);
          load();
          setTimeout(() => {
            Toast.show({ type: 'success', text1: "Ma'lumotlar o'chirildi" });
          }, 500);
        }
      }
    });
  };

  const handleRestore = (item) => {
    Toast.show({
      type: 'confirm',
      text1: "Tiklansinmi?",
      autoHide: false,
      text2: `${item.name} qarzi tiklanadi.`,
      props: {
        onConfirm: async () => {
          await restoreDebt(item.id);
          Toast.hide();
          load();
        }
      }
    });
  };

  const toggleSelectAll = () => {
    if (selected.length === data.length) {
      setSelected([]);
      setIsSelectMode(false);
    } else {
      setSelected(data.map(item => item.id));
      setIsSelectMode(true);
    }
  };

  const handleDeleteForever = (item) => {
    Toast.show({
      type: "confirm",
      text1: "Butunlay o‘chirilsinmi?",
      text2: `${item.name} ma’lumotini qayta tiklab bo‘lmaydi.`,
      autoHide: false,
      props: {
        onConfirm: async () => {
          await deleteDebtForever(item.id);
          Toast.hide();
          load(); // yoki loadArchivedDebts()
          Toast.show({
            type: "success",
            text1: "O‘chirildi"
          });
        }
      }
    });
  };

  const formatNum = (num) =>
    num ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "0";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.iconBtn}
          >
            <ChevronLeft size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.title}>Arxivlanganlar</Text>
        </View>

        {/* SEARCH INPUT - BU ENDI KAFOLATLANGAN */}
        <View style={styles.searchBox}>
          <View style={styles.searchInputWrapper}>
            <Search size={20} color="#94A3B8" />
            <TextInput
              placeholder="Mijoz ismi yoki telefoni..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.input}
            />
          </View>
        </View>

        {isSelectMode && (
          <View style={styles.selectBar}>
            <Text style={styles.selectText}>{selected.length} tanlandi</Text>
            <View style={styles.selectActions}>
              <TouchableOpacity onPress={toggleSelectAll} style={styles.actionBtn}>
                <Text style={styles.restoreTxt}>
                  {selected.length === data.length ? "Bekor" : "Hammasi"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={bulkRestore} style={styles.actionBtn}>
                <Text style={styles.restoreTxt}>Tiklash</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={bulkDelete} style={styles.actionBtn}>
                <Text style={styles.deleteTxt}>O‘chirish</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setSelected([]); setIsSelectMode(false); }}>
                <Text style={styles.cancelTxt}>Bekor</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* CONTENT */}
      {data.length === 0 ? (
        <View style={styles.empty}>
          <Inbox size={60} color="#CBD5E1" strokeWidth={1} />
          <Text style={styles.emptyTitle}>{searchQuery ? "Natija yo'q" : "Arxiv bo'sh"}</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20 }}
          renderItem={({ item }) => {
            const isSelected = selected.includes(item.id);
            return (
              <TouchableOpacity
                onLongPress={() => { setIsSelectMode(true); toggleSelect(item.id); }}
                onPress={() => isSelectMode ? toggleSelect(item.id) : null}
                activeOpacity={0.7}
                style={[styles.card, isSelected && styles.cardSelected]}
              >
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.cardLabel}>Mijoz</Text>
                    <Text style={styles.cardName}>{item.name}</Text>
                  </View>
                  {isSelected && <CheckCircle2 size={24} color="#4F46E5" />}
                </View>

                <View style={styles.divider} />

                <Text style={styles.cardAmount}>
                  {formatNum(item.amount)} <Text style={{ fontSize: 14 }}>UZS</Text>
                </Text>

                {!isSelectMode && (
                  <View style={styles.btnRow}>
                    <TouchableOpacity
                      onPress={() => handleRestore(item)}
                      style={styles.restoreFullBtn}
                    >
                      <ArchiveRestore size={18} color="#4F46E5" />
                      <Text style={styles.restoreFullTxt}>Tiklash</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleDeleteForever(item)}
                      style={[styles.restoreFullBtn, { backgroundColor: "#FEE2E2" }]}
                    >
                      <Trash2 size={18} color="#DC2626" />
                      <Text style={[styles.restoreFullTxt, { color: "#DC2626" }]}>
                        O‘chirish
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { backgroundColor: "white", borderBottomWidth: 1, borderColor: "#F1F5F9" },
  headerTop: { flexDirection: "row", alignItems: "center", padding: 20 },
  iconBtn: { padding: 8, backgroundColor: "#F1F5F9", borderRadius: 12 },
  title: { fontSize: 20, fontWeight: "800", color: "#1E293B", marginLeft: 15 },
  searchBox: { paddingHorizontal: 20, paddingBottom: 15 },
  searchInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 50
  },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: "#1E293B", fontWeight: "500", height: '100%' },
  selectBar: { flexDirection: "row", padding: 15, backgroundColor: "#EEF2FF", justifyContent: "space-between", alignItems: "center" },
  selectText: { fontWeight: "700", color: "#4F46E5" },
  selectActions: { flexDirection: "row", gap: 15 },
  restoreTxt: { color: "#4F46E5", fontWeight: "700" },
  deleteTxt: { color: "#E11D48", fontWeight: "700" },
  cancelTxt: { color: "#64748B" },
  card: { backgroundColor: "white", padding: 18, borderRadius: 22, marginBottom: 14, elevation: 3, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  cardSelected: { borderColor: "#4F46E5", borderWidth: 2, backgroundColor: "#F5F7FF" },
  cardLabel: { fontSize: 12, fontWeight: "700", color: "#64748B", textTransform: "uppercase" },
  cardName: { fontSize: 18, fontWeight: "800", color: "#1E293B" },
  cardAmount: { fontSize: 22, fontWeight: "900", color: "#4F46E5", marginTop: 10 },
  divider: { height: 1, backgroundColor: "#F8FAFC", marginTop: 12 },
  btnRow: { flexDirection: "row", marginTop: 15, gap: 5 },
  restoreFullBtn: { flex: 1, height: 45, borderRadius: 12, backgroundColor: "#EEF2FF", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  restoreFullTxt: { color: "#4F46E5", fontWeight: "700" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: "#475569", marginTop: 15 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
});