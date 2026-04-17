import { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView, StatusBar, Platform, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { addDebt, updateDebt, getTransactions, archiveDebt } from "../services/debtService";
import { Plus, Minus, Save, User, Pencil, Phone, Calendar, ChevronLeft } from "lucide-react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import Toast from "react-native-toast-message";

// Zamonaviy Input komponenti
const CustomInput = ({ icon: Icon, label, value, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={{ fontSize: 13, fontWeight: "700", color: "#64748B", marginBottom: 6, marginLeft: 4, letterSpacing: 0.5 }}>
        {label.toUpperCase()}
      </Text>
      <View style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "white",
        paddingHorizontal: 15,
        height: 54,
        borderRadius: 15,
        borderWidth: 1.5,
        borderColor: focused ? "#4F46E5" : "#F1F5F9",
        elevation: focused ? 4 : 0,
        shadowColor: "#4F46E5",
        shadowOpacity: 0.1,
      }}>
        {Icon && <Icon size={20} color={focused ? "#4F46E5" : "#94A3B8"} />}
        <TextInput
          {...props}
          value={value}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ flex: 1, marginLeft: 12, fontSize: 16, color: "#1E293B", fontWeight: "500" }}
          placeholderTextColor="#94A3B8"
        />
      </View>
    </View>
  );
};

export default function AddDebtScreen({ navigation, route }) {
  const [loading, setLoading] = useState(false);
  const editData = route?.params?.debt;
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [mode, setMode] = useState(null);
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (editData) {
      loadHistory();
      setName(editData.name);
      setAmount(Number(editData.amount));
      setPhone(editData.phone || "");
      if (editData.date && editData.date.includes("-")) setDate(editData.date);
    }
  }, [editData]);

  const loadHistory = async () => {
    const data = await getTransactions(editData.id);
    setHistory(data);
  };

  const handleSave = async () => {
    if (loading) return;

    if (!name.trim()) {
      return Toast.show({ type: "error", text1: "Ism kiritilishi shart" });
    }

    if (!amount || amount <= 0) {
      return Toast.show({ type: "error", text1: "To‘g‘ri summa kiriting" });
    }

    if (phone && phone.length !== 9) {
      return Toast.show({ type: "error", text1: "Telefon raqam noto‘g‘ri formatda!" });
    }

    const debtData = {
      id: editData?.id,
      name,
      amount,
      phone: phone || null,
      date
    };

    try {
      setLoading(true);

      if (editData) {
        const diff = Math.abs(amount - Number(editData.amount));
        const type = amount > Number(editData.amount) ? "+" : "-";

        await updateDebt(
          debtData.id,
          debtData.name,
          debtData.amount,
          debtData.phone,
          debtData.date,
          diff,
          type
        );

        Toast.show({ type: "success", text1: "Yangilandi", text2: "Qarz muvaffaqiyatli yangilandi!" });
      } else {
        await addDebt(
          debtData.name,
          debtData.amount,
          debtData.phone,
          debtData.date,
          amount, // diff: birinchi marta kiritilgan summaning o'zi
          "+"
        );

        Toast.show({ type: "success", text1: "Saqlandi", text2: "Qarz muvaffaqiyatli saqlandi!" });
      }

      navigation.goBack();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "Sanani tanlang";
    const [y, m, d] = iso.split("-");
    return `${d}.${m}.${y}`;
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <StatusBar barStyle="dark-content" translucent />

      {/* HEADER */}
      <View style={{ flexDirection: "row", alignItems: "center", padding: 20, backgroundColor: "white", paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 15, }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 8, backgroundColor: "#F1F5F9", borderRadius: 12 }}>
          <ChevronLeft size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: "800", color: "#1E293B", marginLeft: 15 }}>
          {editData ? "Tahrirlash" : "Yangi qarz"}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>

        <CustomInput
          label="Mijoz ismi"
          icon={User}
          placeholder="Ismni kiriting"
          value={name}
          onChangeText={setName}
        />

        {/* SUMMA KARTASI */}
        <View style={{
          backgroundColor: editData ? "#4F46E5" : "white",
          padding: 20,
          borderRadius: 20,
          marginBottom: 20,
          elevation: 4,
          shadowColor: "#4F46E5",
          shadowOpacity: 0.1,
          borderWidth: editData ? 0 : 1.5,
          borderColor: "#F1F5F9"
        }}>
          <Text style={{
            color: editData ? "rgba(255,255,255,0.7)" : "#64748B",
            fontSize: 13,
            fontWeight: "700",
            letterSpacing: 0.5
          }}>
            {editData ? "JORIY QARZ" : "QARZ MIQDORI"}
          </Text>

          {editData ? (
            <View>
              {/* 2. JORIY SUMMANI KO'RSATISH */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                <Text style={{ fontSize: 30, fontWeight: "800", color: "white" }}>
                  {amount.toLocaleString('ru-RU')} <Text style={{ fontSize: 16 }}>UZS</Text>
                </Text>
              </View>

              {/* 3. PLUS/MINUS TUGMALARI (Sizda bu qolib ketgan edi) */}
              <View style={{ flexDirection: "row", gap: 12, marginTop: 15 }}>
                <TouchableOpacity
                  onPress={() => { setMode("-"); setModalVisible(true); }}
                  style={styles.actionBtn}
                >
                  <Minus color="white" size={20} strokeWidth={3} />
                  <Text style={{ color: "white", fontWeight: "700" }}>To'lov</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => { setMode("+"); setModalVisible(true); }}
                  style={[styles.actionBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
                >
                  <Plus color="white" size={20} strokeWidth={3} />
                  <Text style={{ color: "white", fontWeight: "700" }}>Qarz</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* YANGI QARZ QO'SHISH REJIMI */
            <TextInput
              keyboardType="numeric"
              placeholder="0 UZS"
              value={amount === 0 ? "" : amount.toString()}
              onChangeText={(t) => setAmount(Number(t.replace(/\D/g, "")))}
              style={{ fontSize: 28, fontWeight: "800", color: "#1E293B", marginTop: 5 }}
            />
          )}
        </View>

        <CustomInput
          label="Telefon raqam (ixtiyoriy)"
          icon={Phone}
          placeholder="971234567"
          value={phone}
          keyboardType="phone-pad"
          onChangeText={(t) => {
            const cleaned = t.replace(/\D/g, "").slice(0, 9);
            setPhone(cleaned);
          }}
        />

        {/* SANA SELECTOR */}
        <TouchableOpacity onPress={() => setDatePickerVisible(true)}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#64748B", marginBottom: 6, marginLeft: 4 }}>BERISH SANASI (IXTIYORIY)</Text>
          <View style={styles.datePickerContainer}>
            <Calendar size={20} color="#F59E0B" />
            <Text style={{ marginLeft: 12, fontSize: 16, color: "#1E293B", fontWeight: "500" }}>
              {formatDate(date)}
            </Text>
          </View>
        </TouchableOpacity>

        {/* 4. TARIX BO'LIMI */}
        {editData && (
          <View style={{ marginTop: 10, marginBottom: 20 }}>

            {/* MARKAZIY VIZUAL ELEMENT */}
            <View style={{ alignItems: 'center', marginBottom: 25, marginTop: 10 }}>
              <View style={{
                width: 70,
                height: 70,
                borderRadius: 25,
                backgroundColor: '#EEF2FF',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#E0E7FF',
                shadowColor: "#4F46E5",
                shadowOpacity: 0.1,
                shadowRadius: 10,
                elevation: 2
              }}>
                {/* Soat yoki Tranzaksiya iconi */}
                <Calendar size={32} color="#4F46E5" strokeWidth={1.5} />
              </View>
              <Text style={{ fontSize: 16, fontWeight: "800", color: "#1E293B", marginTop: 12 }}>
                AMALLAR TARIXI
              </Text>
              <View style={{
                backgroundColor: "#E2E8F0",
                paddingHorizontal: 10,
                paddingVertical: 2,
                borderRadius: 20,
                marginTop: 5
              }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: "#64748B" }}>
                  {history.length} TA TRANZAKSIYA
                </Text>
              </View>
            </View>

            {/* RO'YXAT */}
            {history.length === 0 ? (
              <View style={{
                padding: 30,
                alignItems: 'center',
                backgroundColor: 'white',
                borderRadius: 20,
                borderStyle: 'dashed',
                borderWidth: 1.5,
                borderColor: '#CBD5E1'
              }}>
                <Text style={{ color: '#94A3B8', fontWeight: "500" }}>Hozircha tarix mavjud emas</Text>
              </View>
            ) : (
              history.map((item, index) => (
                <View key={item.id} style={styles.historyItem}>
                  <View style={[styles.historyIcon, { backgroundColor: item.type === '+' ? '#FEF3C7' : '#DCFCE7' }]}>
                    {item.type === '+' ? <Plus size={16} color="#D97706" /> : <Minus size={16} color="#16A34A" />}
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={{ fontSize: 14, fontWeight: "700", color: "#1E293B" }}>
                      {/* LOGIKA: Agar bu eng birinchi qo'shilgan qarz bo'lsa (index 0 bo'lsa va turi + bo'lsa) */}
                      {index === 0 && item.type === '+'
                        ? "Olingan qarz"
                        : (item.type === '+' ? "Qarz qo'shildi" : "To'lov qilindi")}
                    </Text>
                    <Text style={{ fontSize: 11, color: "#94A3B8", marginTop: 2 }}>
                      {new Date(item.date).toLocaleString('uz-UZ', { /* ... parametrlar */ })}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 15, fontWeight: "800", color: item.type === '+' ? "#D97706" : "#16A34A" }}>
                    {item.type}{item.amount.toLocaleString('ru-RU')}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* SAVE BUTTON */}
      <View style={{ padding: 20, backgroundColor: "white", borderTopLeftRadius: 30, borderTopRightRadius: 30, elevation: 20 }}>
        <TouchableOpacity onPress={handleSave} activeOpacity={0.8} style={styles.saveButton}>
          <Save color="white" size={22} strokeWidth={2.5} />
          <Text style={{ color: "white", fontWeight: "800", fontSize: 18 }}>Saqlash</Text>
        </TouchableOpacity>
      </View>

      {/* MODALLAR (STILLANGAN) */}
      <AmountModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={mode === "+" ? "Qarz qo'shish" : "To'lov qabul qilish"}
        value={inputValue}
        onChange={setInputValue}
        isDark={isDark}
        onApply={() => {
          const val = Number(inputValue);
          if (!val || val <= 0) return;

          // 1. Mantiqni to'g'irlash: Qo'shish yoki Ayirish
          let newAmount;
          if (mode === "+") {
            newAmount = amount + val;
          } else {
            // To'lov bo'lsa ayiramiz, lekin 0 dan kamayib ketmasin
            newAmount = Math.max(0, amount - val);
          }

          // 2. FULL PAID (To'liq to'landi) mantiqi
          if (mode === "-" && newAmount === 0) {
            setModalVisible(false);
            setInputValue("");
            setAmount(0); // UI da summani 0 qilamiz

            setTimeout(() => {
              Toast.show({
                type: 'confirm',
                text1: "Qarz to‘liq yopildi!",
                text2: "Ushbu mijozni arxivga ko‘chirilsinmi?",
                position: 'bottom',
                autoHide: false,
                bottomOffset: 40,
                props: {
                  onConfirm: async () => {
                    try {
                      // AVVAL bazada summani 0 qilib saqlaymiz (tranzaksiya tarixi uchun)
                      await updateDebt(editData.id, name, 0, phone, date, val, "-");

                      // KEYIN arxivlaymiz
                      await archiveDebt(editData.id);

                      Toast.hide();
                      Toast.show({ type: "success", text1: "Arxivlandi" });
                      navigation.goBack();
                    } catch (e) {
                      console.error("Arxivlashda xato:", e);
                    }
                  }
                }
              });
            }, 500);
            return;
          }

          // 3. Holatni yangilash
          setAmount(newAmount);
          setModalVisible(false);
          setInputValue("");
        }}
      />

      <DateTimePickerModal
        isVisible={datePickerVisible}
        mode="date"
        onConfirm={(d) => { setDate(d.toISOString().split("T")[0]); setDatePickerVisible(false); }}
        onCancel={() => setDatePickerVisible(false)}
      />
    </SafeAreaView >
  );
}

// Yordamchi Modal Komponenti
const AmountModal = ({ visible, onClose, title, value, onChange, onApply, isDark }) => (
  <Modal visible={visible} transparent animationType="none">
    <View style={{ flex: 1, backgroundColor: "rgba(15, 23, 42, 0.7)", justifyContent: "center", padding: 25 }}>
      <View style={{ backgroundColor: "white", borderRadius: 25, padding: 25 }}>
        <Text style={{ fontSize: 20, fontWeight: "800", color: "#1E293B", marginBottom: 20, textAlign: "center" }}>{title}</Text>
        <TextInput
          autoFocus
          keyboardType="numeric"
          placeholder="Summani kiriting"
          placeholderTextColor={isDark ? "#94A3B8" : "#94A3B8"}
          value={value}
          onChangeText={onChange}
          style={{
            backgroundColor: isDark ? "#1E293B" : "#F1F5F9",
            color: isDark ? "white" : "#1E293B",
            padding: 15,
            borderRadius: 15,
            fontSize: 20,
            fontWeight: "700",
            textAlign: "center",
            marginBottom: 20
          }}
        />
        <View style={{ flexDirection: "row", gap: 12 }}>
          <TouchableOpacity onPress={onClose} style={{ flex: 1, padding: 15, borderRadius: 15, backgroundColor: "#F1F5F9", alignItems: "center" }}>
            <Text style={{ fontWeight: "700", color: "#64748B" }}>Bekor qilish</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onApply} style={{ flex: 1, padding: 15, borderRadius: 15, backgroundColor: "#4F46E5", alignItems: "center" }}>
            <Text style={{ fontWeight: "700", color: "white" }}>Tasdiqlash</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = {
  actionBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 12, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 12 },
  datePickerContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "white", paddingHorizontal: 15, height: 54, borderRadius: 15, borderWidth: 1.5, borderColor: "#F1F5F9" },
  saveButton: { backgroundColor: "#4F46E5", height: 60, borderRadius: 20, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, elevation: 8, shadowColor: "#4F46E5", shadowOpacity: 0.4, shadowRadius: 10 },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 15,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  historyIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  }
};