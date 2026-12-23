import { useState } from "react";
import { getQtyAt, changeStock } from "../helpers.js";

function StockInOut({
  products,
  setProducts,
  history,
  setHistory,
  locations,
  notify,
}) {
  const [productId, setProductId] = useState("");
  const [type, setType] = useState("IN");
  const [location, setLocation] = useState("");
  const [amount, setAmount] = useState("");

  const selectedProduct = products.find((item) => {
    return item.id === Number(productId);
  });

  const handleSubmit = (event) => {
    event.preventDefault();

    const number = Number(amount);

    if (!selectedProduct) {
      notify("กรุณาเลือกสินค้า");
      return;
    }
    if (location === "") {
      notify("กรุณาเลือกตำแหน่ง");
      return;
    }
    if (amount === "" || !Number.isInteger(number)) {
      notify("กรุณากรอกจำนวนเป็นจำนวนเต็ม");
      return;
    }
    if (number < 0) {
      notify("จำนวนต้องไม่ติดลบ");
      return;
    }
    if (type !== "ADJUST" && number === 0) {
      notify("จำนวนต้องมากกว่า 0");
      return;
    }

    // ยอดของสินค้านี้ ที่ตำแหน่งที่เลือก
    const currentQty = getQtyAt(selectedProduct, location);

    if (type === "OUT" && number > currentQty) {
      notify("ที่ตำแหน่ง " + location + " มีไม่พอ (มี " + currentQty + ")");
      return;
    }

    // หายอดใหม่ของตำแหน่งนี้
    let newQty = number; // กรณีปรับยอด ยอดใหม่คือค่าที่นับได้
    if (type === "IN") {
      newQty = currentQty + number;
    }
    if (type === "OUT") {
      newQty = currentQty - number;
    }

    const change = newQty - currentQty;

    if (type === "ADJUST" && change === 0) {
      notify("ยอดตรงกับในระบบแล้ว ไม่ต้องปรับ");
      return;
    }

    // แก้ยอดเฉพาะตำแหน่งที่เลือก
    const updatedProduct = changeStock(selectedProduct, location, change);
    const newProducts = products.map((item) => {
      if (item.id === updatedProduct.id) {
        return updatedProduct;
      }
      return item;
    });
    setProducts(newProducts);

    // ถ้าปรับยอด จดส่วนต่าง ถ้าไม่ใช่ จดจำนวนที่กรอก
    let recordAmount = number;
    if (type === "ADJUST") {
      recordAmount = change;
    }

    const record = {
      id: Date.now(),
      date: new Date().toLocaleString("th-TH"),
      productId: selectedProduct.id,
      location: location,
      productName: selectedProduct.name,
      type: type,
      amount: recordAmount,
      detail: "ตำแหน่ง " + location,
    };
    setHistory([record, ...history]);

    setAmount("");
    notify("บันทึกแล้ว ที่ " + location + " คงเหลือ " + newQty, "success");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 mx-auto max-w-md space-y-4 rounded-2xl border border-navy/[0.04] bg-white p-5 shadow-[0_8px_22px_rgba(37,43,66,0.055)]"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 font-bold text-teal">
          <i className="fa-solid fa-arrow-right-arrow-left" aria-hidden="true" />
        </span>
        <div>
          <p className="mb-1 text-[9px] font-bold tracking-[0.14em] text-slate-400">
            STOCK MOVEMENT
          </p>
          <h2 className="text-sm font-bold text-navy">บันทึกการเคลื่อนไหวสินค้า</h2>
        </div>
      </div>
      <select
        className="theme-input w-full"
        value={type}
        onChange={(e) => setType(e.target.value)}
      >
        <option value="IN">รับเข้า</option>
        <option value="OUT">เบิกออก</option>
        <option value="ADJUST">ปรับยอด (ตรวจนับ)</option>
      </select>

      <select
        className="theme-input w-full"
        value={productId}
        onChange={(e) => setProductId(e.target.value)}
      >
        <option value="">เลือกสินค้า</option>
        {products.map((product) => {
          return (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          );
        })}
      </select>

      <select
        className="theme-input w-full"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
      >
        <option value="">เลือกตำแหน่ง</option>
        {locations.map((code) => {
          let text = code;
          if (selectedProduct) {
            text = code + " (มี " + getQtyAt(selectedProduct, code) + ")";
          }
          return (
            <option key={code} value={code}>
              {text}
            </option>
          );
        })}
      </select>

      <input
        className="theme-input w-full"
        type="number"
        placeholder={type === "ADJUST" ? "จำนวนที่นับได้จริง" : "จำนวน"}
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <button className="theme-button-primary w-full">
        บันทึกรายการ
      </button>
    </form>
  );
}

export default StockInOut;
