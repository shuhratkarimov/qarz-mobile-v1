import { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, Modal } from "react-native";
import { addDebt, updateDebt } from "../services/debtService";
import {
  Plus,
  Minus,
  Save,
  User,
  X,
  Pencil,
  Phone,
  Calendar,
  DollarSign,
} from "lucide-react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import Toast from "react-native-toast-message";

const InputRow = ({ icon: Icon, value, onFocus, onBlur, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "white",
        paddingHorizontal: 12,
        height: 52,
        borderRadius: 12,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: isFocused ? "#4F46E5" : "#E5E7EB",
      }}
    >
      {Icon && <Icon size={18} color={isFocused ? "#4F46E5" : "#999"} />}

      <TextInput
        {...props}
        value={value}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          marginLeft: 10,
          flex: 1,
          fontSize: 18,
        }}
        placeholderTextColor="#999"
      />
    </View>
  );
};

export default function AddDebtScreen({ navigation, route }) {
  const editData = route?.params?.debt;
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState(0);
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [editAmountModal, setEditAmountModal] = useState(false);
  const [editAmountInput, setEditAmountInput] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [mode, setMode] = useState(null); // + yoki -

  useEffect(() => {
    if (editData) {
      setName(editData.name);
      setAmount(Number(editData.amount));
    }
  }, [editData]);

  const openAmountEdit = () => {
    setEditAmountInput(amount.toString());
    setEditAmountModal(true);
  };

  const resetModal = () => {
    setInputValue("");
    setMode(null);
  };

  const saveDirectAmount = () => {
    const value = Number(editAmountInput);

    setAmount(value || 0);

    setEditAmountModal(false);
    setEditAmountInput("");
  };

  // modal ochish
  const openModal = (type) => {
    setMode(type);
    setInputValue("");
    setModalVisible(true);
  };

  useEffect(() => {
    if (editData) {
      setName(editData.name);
      setAmount(Number(editData.amount));
      setPhone(editData.phone || "");
      setDate(editData.date || "");
    }
  }, [editData]);

  // hisoblash
  const applyChange = () => {
    const value = Number(inputValue);

    if (!value) return;

    if (mode === "+") {
      setAmount((prev) => prev + value);
    } else {
      setAmount((prev) => (prev - value < 0 ? 0 : prev - value));
    }

    setModalVisible(false);
    resetModal();
  };

    const handleSave = () => {
      // ISM tekshiruv
      if (!name.trim()) {
        Toast.show({
          type: "error",
          text1: "Xatolik",
          text2: "Ism kiritilishi shart",
        });
        return;
      }

      // SUMMA tekshiruv
      if (!amount || amount <= 0) {
        Toast.show({
          type: "error",
          text1: "Xatolik",
          text2: "To‘g‘ri summa kiriting",
        });
        return;
      }

      // TELEFON tekshiruv (agar yozilgan bo‘lsa)
      if (phone && phone.length !== 9) {
        Toast.show({
          type: "error",
          text1: "Xatolik",
          text2: "Telefon raqam to‘liq emas",
        });
        return;
      }

      const debtData = {
        id: editData?.id,
        name,
        amount,
        phone: phone || null,
        date: date
      };

      if (editData) {
        updateDebt(
          debtData.id,
          debtData.name,
          debtData.amount,
          debtData.phone,
          debtData.date,
          () => {
            Toast.show({
              type: "success",
              text1: "Yangilandi",
              text2: "Qarz ma’lumotlari o‘zgartirildi",
            });

            navigation.goBack();
          }
        );
      } else {
        addDebt(
          debtData.name,
          debtData.amount,
          debtData.phone,
          debtData.date,
          () => {
            Toast.show({
              type: "success",
              text1: "Muvaffaqiyatli qo‘shildi",
              text2: "Yangi qarz saqlandi",
            });

            navigation.goBack();
          }
        );
      }
    };

    const closeEditAmountModal = () => {
      setEditAmountModal(false);
      setEditAmountInput("");
    };

    const closeMainModal = () => {
      setModalVisible(false);
      resetModal();
    };

    const formatPhone = (value) => {
      let cleaned = value.replace(/\D/g, "");

      // faqat Uzbekistan number (9 digits after 998)
      if (cleaned.startsWith("998")) {
        cleaned = cleaned.slice(3);
      }

      cleaned = cleaned.slice(0, 9);

      let result = "+998 ";

      if (cleaned.length > 0) result += cleaned.slice(0, 2);
      if (cleaned.length > 2) result += " " + cleaned.slice(2, 5);
      if (cleaned.length > 5) result += " " + cleaned.slice(5, 7);
      if (cleaned.length > 7) result += " " + cleaned.slice(7, 9);

      return result;
    };

    const formatDate = (iso) => {
      if (!iso || !iso.includes("-")) return "";

      const [y, m, d] = iso.split("-");

      if (!y || !m || !d) return "";

      return `${d}.${m}.${y}`;
    };

    useEffect(() => {
      if (editData) {
        setName(editData.name);
        setAmount(Number(editData.amount));
        setPhone(editData.phone || "");

        // 🔥 FIX: faqat ISO bo‘lsa qabul qil
        if (editData.date && editData.date.includes("-")) {
          setDate(editData.date);
        } else {
          setDate("");
        }
      }
    }, [editData]);

    const PhoneInput = ({ value, onChange }) => {
      const [focused, setFocused] = useState(false);

      return (
        <View style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "white",
          borderWidth: 1,
          borderColor: focused ? "#4F46E5" : "#E5E7EB",
          paddingHorizontal: 12,
          height: 52,
          borderRadius: 12,
          marginBottom: 15
        }}>
          <Phone size={18} color={focused ? "#4F46E5" : "#999"} />

          <TextInput
            style={{ marginLeft: 10, flex: 1 }}
            keyboardType="phone-pad"
            value={value}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChangeText={(text) => {
              let cleaned = text.replace(/\D/g, "");
              if (cleaned.startsWith("998")) cleaned = cleaned.slice(3);
              onChange(cleaned.slice(0, 9));
            }}
            placeholder="+998 90 123 45 67"
          />
        </View>
      );
    };

    return (
      <View style={{ flex: 1, backgroundColor: "#F5F7FB", padding: 20 }}>
        {/* HEADER */}
        <View style={{ marginBottom: 25, marginTop: 10 }}>
          <Text style={{ fontSize: 28, fontWeight: "800", color: "#1E293B" }}>
            {editData ? "Tahrirlash" : "Yangi qarz"}
          </Text>
        </View>

        {/* INPUTS SECTION */}
        <InputRow
          icon={User}
          placeholder="Ism"
          value={name}
          onChangeText={setName}
        />

        {/* JORIY SUMMA KARTASI (FAQAT EDIT MODEDA) */}
        {editData ? (
          <View style={{
            backgroundColor: "white",
            padding: 20,
            borderRadius: 20,
            marginBottom: 15,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#E5E7EB"
          }}>
            <Text style={{ color: "#64748B", fontSize: 18, marginBottom: 5 }}>Joriy qarz miqdori</Text>
            <TouchableOpacity onPress={openAmountEdit} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontSize: 32, fontWeight: "800", color: "#4F46E5" }}>
                {amount.toLocaleString('ru-RU')} <Text style={{ fontSize: 18, color: "#94A3B8" }}>so'm</Text>
              </Text>
              <Pencil size={14} color="#94A3B8" style={{ marginLeft: 10 }} />
            </TouchableOpacity>

            <View style={{ flexDirection: "row", gap: 15, marginTop: 15 }}>
              <TouchableOpacity
                onPress={() => openModal("-")}
                style={{ backgroundColor: "#FEE2E2", padding: 12, borderRadius: 12, flex: 1, alignItems: "center" }}
              >
                <Minus color="#DC2626" size={24} strokeWidth={3} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => openModal("+")}
                style={{ backgroundColor: "#DCFCE7", padding: 12, borderRadius: 12, flex: 1, alignItems: "center" }}
              >
                <Plus color="#16A34A" size={24} strokeWidth={3} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <InputRow
            icon={DollarSign}
            placeholder="Summa kiriting"
            value={amount === 0 ? "" : amount.toString()}
            onChangeText={(text) => {
              const num = text.replace(/[^0-9]/g, "");
              setAmount(num === "" ? 0 : Number(num));
            }}
            keyboardType="numeric"
          />
        )}

        <InputRow
          icon={Phone}
          placeholder="+998 90 123 45 67"
          value={formatPhone(phone)}
          keyboardType="phone-pad"
          onChangeText={(text) => {
            let cleaned = text.replace(/\D/g, "");
            if (cleaned.startsWith("998")) cleaned = cleaned.slice(3);
            setPhone(cleaned.slice(0, 9));
          }}
        />

        <TouchableOpacity onPress={() => setDatePickerVisible(true)} activeOpacity={0.8}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "white",
              paddingHorizontal: 12,
              height: 52,
              borderRadius: 12,
              marginBottom: 15,
              borderWidth: 1,
              borderColor: "#E5E7EB",
            }}
          >
            <Calendar size={18} color="#F59E0B" />

            <Text style={{ marginLeft: 10, color: date ? "#000" : "#999", fontSize: 18 }}>
              {date ? formatDate(date) : "Sanani tanlang"}
            </Text>
          </View>
        </TouchableOpacity>

        {/* SAQLASH TUGMASI */}
        <TouchableOpacity
          onPress={handleSave}
          activeOpacity={0.9}
          style={{
            marginTop: "auto", // Tugmani pastga suradi
            marginBottom: 20,
            backgroundColor: "#4F46E5",
            paddingVertical: 18,
            borderRadius: 16,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 10,
            elevation: 4,
            shadowColor: "#4F46E5",
            shadowOpacity: 0.3,
            shadowRadius: 10,
          }}
        >
          <Save color="white" size={20} strokeWidth={2.5} />
          <Text style={{ color: "white", fontWeight: "700", fontSize: 17 }}>
            Saqlash
          </Text>
        </TouchableOpacity>

        <Modal
          visible={editAmountModal}
          transparent
          animationType="fade"
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={closeEditAmountModal}
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.4)",
              justifyContent: "center",
              padding: 20,
            }}
          >
            {/* CARD */}
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => { }}
              style={{
                backgroundColor: "white",
                padding: 20,
                borderRadius: 16,
              }}
            >
              {/* CLOSE BUTTON */}
              <TouchableOpacity
                onPress={closeEditAmountModal}
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                }}
              >
                <X size={20} color="#999" />
              </TouchableOpacity>

              <Text style={{ marginBottom: 10, fontSize: 18 }}>Summani tahrirlash</Text>

              <TextInput
                keyboardType="numeric"
                value={editAmountInput}
                onChangeText={setEditAmountInput}
                style={{
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  padding: 10,
                  fontSize: 18,
                  borderRadius: 10,
                  marginBottom: 15,
                }}
              />

              <TouchableOpacity
                onPress={saveDirectAmount}
                style={{
                  backgroundColor: "#4F46E5",
                  padding: 12,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white", fontSize: 18 }}>Saqlash</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>

        <Modal visible={modalVisible} transparent animationType="none">
          <TouchableOpacity
            activeOpacity={1}
            onPress={closeMainModal}
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.4)",
              justifyContent: "center",
              padding: 20,
            }}
          >
            {/* CARD */}
            <TouchableOpacity
              activeOpacity={1}
              onPress={() => { }}
              style={{
                backgroundColor: "white",
                padding: 20,
                borderRadius: 16,
              }}
            >
              {/* CLOSE */}
              <TouchableOpacity
                onPress={closeMainModal}
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                }}
              >
                <X size={20} color="#999" />
              </TouchableOpacity>

              <Text style={{ marginBottom: 10, fontSize: 18 }}>
                {mode === "+" ? "Qo‘shish" : "Kamaytirish"} summasi
              </Text>

              <TextInput
                placeholder="Masalan: 15000"
                keyboardType="numeric"
                value={inputValue}
                onChangeText={setInputValue}
                style={{
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  fontSize: 18,
                  padding: 10,
                  borderRadius: 10,
                  marginBottom: 15,
                }}
              />

              <TouchableOpacity
                onPress={applyChange}
                style={{
                  backgroundColor: "#4F46E5",
                  padding: 12,
                  borderRadius: 10,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "white", fontSize: 18 }}>Tasdiqlash</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
        <DateTimePickerModal
          isVisible={datePickerVisible}
          mode="date"
          onConfirm={(selectedDate) => {
            const iso = selectedDate.toISOString().split("T")[0];
            setDate(iso);
            setDatePickerVisible(false);
          }}
          onCancel={() => setDatePickerVisible(false)}
        />
      </View>
    );
  }