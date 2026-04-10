import { View, Text, TouchableOpacity, Modal } from "react-native";
import {
  Pencil, Trash2, X, Phone,
  Calendar,
  User,
  DollarSign,
} from "lucide-react-native";
import { useState } from "react";

export default function DebtItem({ item, onDelete, onEdit }) {
  const [visible, setVisible] = useState(false);

  // Summani formatlash (15000 -> 15 000)
  const formatNum = (num) =>
    num ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "0";

  const formatDate = (dateValue) => {
    try {
      const d = new Date(dateValue);
      if (isNaN(d.getTime())) return dateValue;

      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0'); // Oylar 0 dan boshlanadi
      const year = d.getFullYear();

      return `${day}.${month}.${year}`; // Aynan nuqta bilan birlashtiramiz
    } catch (e) {
      return dateValue;
    }
  };

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={() => setVisible(true)}>
      <View
        style={{
          backgroundColor: "white",
          padding: 16,
          borderRadius: 20,
          marginBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          // Premium ko'rinish uchun soya effekti
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 3,
        }}
      >
        {/* CHAP TOMON: MA'LUMOTLAR */}
        <View style={{ flex: 1, marginRight: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
            <User size={18} color="#4F46E5" />
            <Text style={{ fontSize: 22, fontWeight: "700", marginLeft: 8 }}>
              {item.name}
            </Text>
          </View>

          <Text style={{ color: "#475569", marginTop: 4, fontSize: 18, fontWeight: "600" }}>
            {formatNum(item.amount)} <Text style={{ fontSize: 18, color: "#94A3B8" }}>so‘m</Text>
          </Text>

          {
            item.date && <View style={{ marginTop: 6, backgroundColor: '#F1F5F9', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
              <Text style={{ color: "#64748B", fontSize: 18, fontWeight: "500" }}>
                {formatDate(item.date)}
              </Text>
            </View>
          }
        </View>

        {/* O'NG TOMON: TUGMALAR */}
        <View style={{ flexDirection: "row", gap: 10 }}>
          <TouchableOpacity
            onPress={() => onEdit(item)}
            activeOpacity={0.6}
            style={{
              backgroundColor: "#EFF6FF",
              width: 42,
              height: 42,
              borderRadius: 14,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Pencil size={20} color="#2563EB" strokeWidth={2.5} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onDelete(item.id)}
            activeOpacity={0.6}
            style={{
              backgroundColor: "#FFF1F2",
              width: 42,
              height: 42,
              borderRadius: 14,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Trash2 size={20} color="#E11D48" strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </View>
      <Modal visible={visible} transparent animationType="none">
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setVisible(false)}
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
              borderRadius: 20,
              padding: 20,
            }}
          >
            {/* CLOSE */}
            <TouchableOpacity
              onPress={() => setVisible(false)}
              style={{
                position: "absolute",
                top: 12,
                right: 12,
              }}
            >
              <X size={20} color="#999" />
            </TouchableOpacity>

            {/* NAME */}
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
              <User size={18} color="#4F46E5" />
              <Text style={{ fontSize: 22, fontWeight: "700", marginLeft: 8 }}>
                {item.name}
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
              <DollarSign size={20} color="#16A34A" />
              <Text style={{ fontSize: 18, marginLeft: 8 }}>
                {formatNum(item.amount)} so‘m
              </Text>
            </View>

            {/* PHONE */}
            {item.phone ? (
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <Phone size={18} color="#2563EB" />
                <Text style={{ marginLeft: 8, fontSize: 18 }}>
                  {item.phone}
                </Text>
              </View>
            ) : null}

            {item.date ? (
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <Calendar size={18} color="#F59E0B" />
                <Text style={{ marginLeft: 8 }}>
                  {formatDate(item.date)}
                </Text>
              </View>
            ) : null}

            {/* ACTIONS */}
            <View style={{ flexDirection: "row", gap: 10, marginTop: 15 }}>
              <TouchableOpacity
                onPress={() => {
                  setVisible(false);

                  requestAnimationFrame(() => {
                    onEdit(item);
                  });
                }}
                style={{
                  flex: 1,
                  backgroundColor: "#EFF6FF",
                  padding: 12,
                  borderRadius: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#2563EB", fontWeight: "600" }}>
                  Tahrirlash
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setVisible(false);
                  onDelete(item.id);
                }}
                style={{
                  flex: 1,
                  backgroundColor: "#FFF1F2",
                  padding: 12,
                  borderRadius: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#E11D48", fontWeight: "600" }}>
                  O‘chirish
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </TouchableOpacity>
  );
}