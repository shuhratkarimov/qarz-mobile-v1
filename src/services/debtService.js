import db from "../db/database";

// Barcha qarzlarni olish
const getDebts = async (setDebts) => {
  try {
    // getAllAsync — barcha qatorlarni massiv ko'rinishida qaytaradi
    const allRows = await db.getAllAsync("SELECT * FROM debts ORDER BY id DESC;");
    setDebts(allRows);
  } catch (error) {
    console.error("Qarzlarni yuklashda xatolik:", error);
  }
};

// Yangi qarz qo'shish
const addDebt = async (name, amount, phone, date, callback) => {

  try {
    // runAsync — INSERT, UPDATE, DELETE amallari uchun ishlatiladi
    await db.runAsync(
      "INSERT INTO debts (name, amount, phone, date) VALUES (?, ?, ?, ?);",
      [name, amount, phone, date]
    );
    if (callback) callback();
  } catch (error) {
    console.error("Qarz qo'shishda xatolik:", error);
  }
};

export const searchDebts = async (query) => {
  try {
    const q = `%${query}%`;

    const rows = await db.getAllAsync(
      "SELECT * FROM debts WHERE name LIKE ? OR phone LIKE ? ORDER BY id DESC;",
      [q, q]
    );

    return rows;
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
};

// Qarzni tahrirlash
const updateDebt = async (id, name, amount, phone, date, callback) => {
  try {
    await db.runAsync(
      "UPDATE debts SET name = ?, amount = ?, phone = ?, date = ? WHERE id = ?;",
      [name, amount, phone, date, id],
    );

    if (callback) callback();
  } catch (error) {
    console.error("Tahrirlashda xatolik:", error);
  }
};

// Qarzni o'chirish
const deleteDebt = async (id, callback) => {
  try {
    await db.runAsync("DELETE FROM debts WHERE id = ?;", [id]);
    if (callback) callback();
  } catch (error) {
    console.error("O'chirishda xatolik:", error);
  }
};

export {
  getDebts,
  addDebt,
  updateDebt,
  deleteDebt
};