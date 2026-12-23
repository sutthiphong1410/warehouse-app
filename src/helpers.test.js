import { test, expect } from "vitest";
import {
  getTotalQty, getQtyAt, changeStock, checkBackup, getDailyChartData,
} from "./helpers.js";

// สินค้าตัวอย่างที่ใช้ทดสอบ
const tape = {
  id: 1,
  name: "เทปกาว",
  min: 20,
  stocks: [
    { location: "A-02", qty: 8 },
    { location: "B-01", qty: 5 },
  ],
};

test("getTotalQty บวกทุกตำแหน่ง", function () {
  expect(getTotalQty(tape)).toBe(13);
});

test("getQtyAt ตำแหน่งที่ไม่มี คืน 0", function () {
  expect(getQtyAt(tape, "Z-99")).toBe(0);
});

test("changeStock เพิ่มยอด", function () {
  const result = changeStock(tape, "A-02", 10);
  expect(getQtyAt(result, "A-02")).toBe(18);
});

test("changeStock ไม่แก้สินค้าตัวเดิม", function () {
  changeStock(tape, "A-02", 10);
  expect(getQtyAt(tape, "A-02")).toBe(8);
});

test("changeStock ถ้าเหลือ 0 ตำแหน่งนั้นต้องหายไป", function () {
  const result = changeStock(tape, "A-02", -8);
  expect(result.stocks.length).toBe(1);
  expect(getQtyAt(result, "A-02")).toBe(0);
});

test("changeStock เรียงตำแหน่งตามชื่อ", function () {
  const result = changeStock(tape, "A-01", 3);
  const names = result.stocks.map(function (s) {
    return s.location;
  });
  expect(names).toEqual(["A-01", "A-02", "B-01"]);
});

const goodBackup = {
  products: [{ id: 1, name: "เทปกาว", min: 20, stocks: [{ location: "A-02", qty: 8 }] }],
  history: [],
  locations: ["A-02"],
};

test("checkBackup ไฟล์ที่ถูกต้องต้องผ่าน", function () {
  expect(checkBackup(goodBackup)).toBe("");
});

test("checkBackup ปฏิเสธสินค้าที่อยู่ในตำแหน่งที่ไม่มีในรายการ", function () {
  const bad = { ...goodBackup, locations: ["B-01"] };
  expect(checkBackup(bad)).not.toBe("");
});

test("checkBackup ปฏิเสธข้อมูลที่ไม่ใช่ออบเจ็กต์", function () {
  expect(checkBackup("hello")).not.toBe("");
});

test("getDailyChartData นับเฉพาะรับเข้า/เบิกออกที่ไม่ถูกยกเลิก", function () {
  const now = Date.now();
  const history = [
    { id: now, type: "IN", amount: 10 },
    { id: now + 1, type: "IN", amount: 5, cancelled: true },
    { id: now + 2, type: "OUT", amount: 3 },
    { id: now + 3, type: "MOVE", amount: 99 },
  ];

  const days = getDailyChartData(history, 7);

  expect(days.length).toBe(7);
  expect(days[6].in).toBe(10); // วันนี้อยู่ท้ายสุด
  expect(days[6].out).toBe(3);
});