import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import {
  Pencil, Trash2, X, Phone,
  Calendar, User, DollarSign,
  ChevronRight, CheckCircle2, Circle
} from "lucide-react-native";
import React, { useState } from "react";
import Toast from "react-native-toast-message";

function DebtItem({ item, onDelete, onEdit, isSelectMode, isSelected, onSelect }) {
  const [visible, setVisible] = useState(false);
  const formatNum = (num) =>
    num ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") : "0";

  const handlePress = () => {
    if (isSelectMode) {
      onSelect(item.id);
    } else {
      setVisible(true);
    }
  };

  // Arxivlashni tasdiqlash
  const confirmArchive = () => {
    setVisible(false);
    Toast.show({
      type: 'confirm',
      text1: "Arxivlansinmi?",
      text2: `${item.name}ning qarzi arxivga ko'chiriladi.`,
      position: 'bottom',
      autoHide: false,
      bottomOffset: 20,
      props: {
        onConfirm: async () => {
          // 1. Arxivlash funksiyasini chaqiramiz (HomeScreen dagi yangilangan funksiya)
          await onDelete(item.id);

          // 2. Toastni yopamiz
          Toast.hide();

          // 3. Muvaffaqiyat xabarini chiqaramiz
          setTimeout(() => {
            Toast.show({
              type: 'success',
              text1: "Muvaffaqiyatli bajarildi",
              text2: "Ma'lumotlar arxivga ko'chirildi.",
              visibilityTime: 2000,
              autoHide: true,
            });
          }, 100);
        }
      }
    });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      onLongPress={() => onSelect(item.id)} // Bosib turganda tanlash rejimi boshlanadi
    >
      <View style={[
        styles.card,
        isSelected && styles.cardSelected // Tanlanganda rang o'zgaradi
      ]}>
        {/* SELECT MODE INDICATOR */}
        {isSelectMode && (
          <View style={{ marginRight: 12, justifyContent: 'center' }}>
            {isSelected ? (
              <CheckCircle2 size={24} color="#4F46E5" />
            ) : (
              <Circle size={24} color="#CBD5E1" />
            )}
          </View>
        )}

        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
            <View style={styles.avatarMini}>
              <User size={14} color="#4F46E5" />
            </View>
            <Text style={styles.nameText} numberOfLines={1}>
              {item.name}
            </Text>
          </View>

          <Text style={styles.amountText}>
            {formatNum(item.amount)} <Text style={{ fontSize: 14, color: "#94A3B8", fontWeight: "600" }}>UZS</Text>
          </Text>
        </View>

        {!isSelectMode && (
          <View style={{ justifyContent: "center", paddingLeft: 10 }}>
            <View style={styles.chevronCircle}>
              <ChevronRight size={18} color="#94A3B8" />
            </View>
          </View>
        )}
      </View>

      <Modal visible={visible} transparent animationType="slide">
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setVisible(false)}
          style={styles.modalOverlay}
        >
          <TouchableOpacity activeOpacity={1} style={styles.modalContent}>
            <TouchableOpacity onPress={() => setVisible(false)} style={styles.closeBtn}>
              <X size={20} color="#64748B" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Mijoz ma'lumotlari</Text>

            <View style={styles.detailRow}>
              <View style={[styles.iconBox, { backgroundColor: "#EEF2FF" }]}>
                <User size={20} color="#4F46E5" />
              </View>
              <View>
                <Text style={styles.label}>ISMI</Text>
                <Text style={styles.value}>{item.name}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={[styles.iconBox, { backgroundColor: "#ECFDF5" }]}>
                <DollarSign size={20} color="#10B981" />
              </View>
              <View>
                <Text style={styles.label}>QARZ MIQDORI</Text>
                <Text style={[styles.value, { color: "#10B981" }]}>{formatNum(item.amount)} UZS</Text>
              </View>
            </View>

            {item.phone && (
              <View style={styles.detailRow}>
                <View style={[styles.iconBox, { backgroundColor: "#EFF6FF" }]}>
                  <Phone size={20} color="#3B82F6" />
                </View>
                <View>
                  <Text style={styles.label}>TELEFON</Text>
                  <Text style={styles.value}>{item.phone}</Text>
                </View>
              </View>
            )}

            <View style={styles.modalActions}>
              {/* Tahrirlash tugmasi */}
              <TouchableOpacity
                onPress={() => {
                  setVisible(false); // Modalni yopish
                  onEdit(item);      // To'g'ridan-to'g'ri tahrirlash funksiyasini chaqirish
                }}
                style={[styles.actionBtn, { backgroundColor: "#4F46E5" }]}
              >
                <Pencil size={18} color="white" />
                <Text style={styles.actionBtnText}>Tahrirlash</Text>
              </TouchableOpacity>

              {/* Arxivlash tugmasi */}
              <TouchableOpacity
                onPress={confirmArchive} // Yangi funksiya
                style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]}
              >
                <Trash2 size={18} color="#EF4444" />
                <Text style={[styles.actionBtnText, { color: "#EF4444" }]}>
                  Arxivlash
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  avatarMini: {
    backgroundColor: "#EEF2FF",
    padding: 6,
    borderRadius: 8,
    marginRight: 10
  },
  nameText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    flex: 1
  },
  cardSelected: {
    borderColor: "#4F46E5",
    backgroundColor: "#F5F7FF",
    borderWidth: 1.5
  },
  amountText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#4F46E5",
    marginTop: 4
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: "flex-start",
    gap: 6
  },
  dateText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600"
  },
  chevronCircle: {
    backgroundColor: "#F1F5F9",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center"
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    justifyContent: "flex-end" // Pastdan chiqadi
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingBottom: 40
  },
  closeBtn: {
    alignSelf: "flex-end",
    backgroundColor: "#F1F5F9",
    padding: 8,
    borderRadius: 12
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 25
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 15
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    letterSpacing: 1
  },
  value: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1E293B",
    marginTop: 2
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20
  },
  actionBtn: {
    flex: 1,
    height: 54,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  actionBtnText: {
    color: "white",
    fontWeight: "700",
    fontSize: 15
  }
});

export default React.memo(DebtItem);