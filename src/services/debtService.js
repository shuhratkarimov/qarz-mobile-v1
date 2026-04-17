import db from "../db/database";
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import XLSX from 'xlsx';
import Toast from "react-native-toast-message";

/**
 * 1. ASOSIY QARZLAR RO'YXATI
 */
export const getDebts = async (setDebts = null) => {
  try {
    const allRows = await db.getAllAsync("SELECT * FROM debts WHERE isArchived = 0 ORDER BY id DESC;");
    if (typeof setDebts === 'function') setDebts(allRows);
    return allRows;
  } catch (error) {
    console.error("Qarzlarni yuklashda xatolik:", error);
    return [];
  }
};

/**
/**
 * 2. QARZ QO'SHISH VA BIRINCHI TRANZAKSIYANI YOZISH
 */
export const addDebt = async (name, amount, phone, date) => {
  try {
    await db.withTransactionAsync(async () => {
      // 1. Qarzni asosiy jadvalga qo'shamiz
      const result = await db.runAsync(
        "INSERT INTO debts (name, amount, phone, date) VALUES (?, ?, ?, ?);",
        [name, amount, phone, date]
      );

      // 2. Yangi yaratilgan qarzning ID sini olamiz
      const newDebtId = result.lastInsertRowId;

      // 3. Tranzaksiyalar tarixiga "Olingan qarz" yozuvini qo'shamiz
      // Bu yerda type: '+' bo'ladi
      await db.runAsync(
        "INSERT INTO transactions (debt_id, amount, type, date) VALUES (?, ?, ?, ?);",
        [newDebtId, amount, "+", new Date().toISOString()]
      );
    });
    return true;
  } catch (error) {
    console.error("Qarz qo'shishda xato:", error);
    throw error;
  }
};

/**
 * 3. QARZNI YANGILASH VA TRANZAKSIYA TARIXINI YOZISH
 */
export const updateDebt = async (id, name, amount, phone, date, diff, type, callback) => {
  try {
    await db.withTransactionAsync(async () => {
      // Umumiy qarzni yangilash
      await db.runAsync(
        "UPDATE debts SET name = ?, amount = ?, phone = ?, date = ? WHERE id = ?;",
        [name, amount, phone, date, id]
      );

      // Agar summa o'zgargan bo'lsa, tarixga yozish
      if (diff > 0) {
        await db.runAsync(
          "INSERT INTO transactions (debt_id, amount, type, date) VALUES (?, ?, ?, ?);",
          [id, diff, type, new Date().toISOString()]
        );
      }
    });
    if (callback) callback();
  } catch (error) {
    console.error("Tarixni yozishda xatolik:", error);
  }
};

/**
 * 4. QIDIRUV
 */
export const searchDebts = async (query) => {
  try {
    const q = `%${query}%`;
    return await db.getAllAsync(
      "SELECT * FROM debts WHERE isArchived = 0 AND (name LIKE ? OR phone LIKE ?) ORDER BY id DESC;",
      [q, q]
    );
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
};

export const searchArchivedDebts = async (query) => {
  try {
    const q = `%${query}%`;
    return await db.getAllAsync(
      "SELECT * FROM debts WHERE isArchived = 1 AND (name LIKE ? OR phone LIKE ?) ORDER BY id DESC;",
      [q, q]
    );
  } catch (error) {
    console.error("Archive search error:", error);
    return [];
  }
};

/**
 * 5. TRANZAKSIYALAR TARIXINI OLISH
 */
export const getTransactions = async (debtId) => {
  try {
    return await db.getAllAsync(
      "SELECT * FROM transactions WHERE debt_id = ? ORDER BY id DESC;",
      [debtId]
    );
  } catch (error) {
    console.error("Tarixni yuklashda xatolik:", error);
    return [];
  }
};

/**
 * 6. ARXIV VA O'CHIRISH
 */
export const archiveDebt = async (id, callback) => {
  try {
    await db.runAsync("UPDATE debts SET isArchived = 1 WHERE id = ?;", [id]);
    if (callback) callback();
  } catch (e) { console.error(e); }
};

export const restoreDebt = async (id, callback) => {
  try {
    await db.runAsync("UPDATE debts SET isArchived = 0 WHERE id = ?;", [id]);
    if (callback) callback();
  } catch (e) { console.error(e); }
};

export const getArchivedDebts = async () => {
  try {
    return await db.getAllAsync("SELECT * FROM debts WHERE isArchived = 1 ORDER BY id DESC;");
  } catch (e) { return []; }
};

export const deleteDebtForever = async (id, callback) => {
  try {
    await db.runAsync("DELETE FROM debts WHERE id = ?", [id]);
    if (callback) callback();
  } catch (e) { console.error(e); }
};

/**
 * 7. EXCEL EKSPORT / IMPORT
 */
export const exportToExcel = async (debts) => {
  try {
    if (!debts || debts.length === 0) {
      Toast.show({ type: "error", text1: "Xatolik", text2: "Eksport uchun ma'lumot yo'q" });
      return;
    }

    const data = debts.map((item) => ({
      "Ism": item.name,
      "Summa (so'm)": item.amount,
      "Telefon": item.phone || "",
      "Sana": item.date || ""
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Qarzlar");

    const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const fileName = `eQarz-Qarzlar-${new Date().getTime()}.xlsx`;
    const fileUri = FileSystem.cacheDirectory + fileName;

    await FileSystem.writeAsStringAsync(fileUri, wbout, { encoding: "base64" });

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Hisobotni saqlash',
      });
    }
  } catch (error) {
    console.error("Export error:", error);
  }
};

export const importFromExcel = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      copyToCacheDirectory: true
    });

    if (result.canceled) return null;

    const fileUri = result.assets[0].uri;
    const fileBase64 = await FileSystem.readAsStringAsync(fileUri, { encoding: "base64" });

    const workbook = XLSX.read(fileBase64, { type: 'base64' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(sheet);

    if (jsonData.length === 0) {
      Toast.show({ type: "error", text1: "Xatolik", text2: "Fayl ichida ma'lumot topilmadi" });
      return null;
    }

    return jsonData; // Ma'lumotlarni HomeScreen'ga qaytaramiz
  } catch (error) {
    console.error("Import error:", error);
    Toast.show({ type: "error", text1: "Xatolik", text2: "Faylni o'qishda xato yuz berdi" });
    return null;
  }
};

// Ma'lumotlarni bazaga saqlash uchun alohida funksiya
export const saveImportedData = async (data, callback) => {
  try {
    await db.withTransactionAsync(async () => {
      for (const row of data) {
        await db.runAsync(
          "INSERT INTO debts (name, amount, phone, date) VALUES (?, ?, ?, ?);",
          [
            row["Ism"] || "Noma'lum",
            row["Summa (so'm)"] || 0,
            row["Telefon"] || null,
            row["Sana"] || new Date().toISOString().split('T')[0]
          ]
        );
      }
    });
    if (callback) callback();
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
};