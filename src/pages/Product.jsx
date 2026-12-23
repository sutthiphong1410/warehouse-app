import { useState } from "react";

import {
  getTotalQty,
  getLocationText,
  downloadCsv,
  getToday,
} from "../helpers.js";
import Pagination from "../Pagination.jsx";

function Products({
  products,
  setProducts,
  locations,
  notify,
  history,
  setHistory,
}) {
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [min, setMin] = useState("");
  const [location, setLocation] = useState(locations[0]);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  function startEdit(product) {
    setEditingId(product.id);
    setName(product.name);
    setMin(product.min);
  }

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setQty("");
    setMin("");
    setLocation(locations[0]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (name.trim() === "" || min === "") {
      notify("กรุณากรอกชื่อและจำนวนขั้นต่ำ");
      return;
    }

    const duplicated = products.some((item) => {
      return item.name === name.trim() && item.id !== editingId;
    });
    if (duplicated) {
      notify("มีสินค้าชื่อนี้แล้ว");
      return;
    }

    // โหมดแก้ไข: แก้ได้แค่ชื่อกับจำนวนขั้นต่ำ
    if (editingId !== null) {
      const newProducts = products.map((item) => {
        if (item.id === editingId) {
          return { ...item, name: name.trim(), min: Number(min) };
        }
        return item;
      });
      setProducts(newProducts);
      resetForm();
      notify("แก้ไขสินค้าแล้ว", "success");
      return;
    }

    // โหมดเพิ่ม
    const qtyNumber = Number(qty);
    if (qty === "" || !Number.isInteger(qtyNumber) || qtyNumber < 0) {
      notify("จำนวนเริ่มต้นต้องเป็นจำนวนเต็ม 0 ขึ้นไป");
      return;
    }
    if (!location) {
      notify("กรุณาเพิ่มตำแหน่งจัดเก็บก่อน");
      return;
    }

    let stocks = [];
    if (qtyNumber > 0) {
      stocks = [{ location: location, qty: qtyNumber }];
    }

    const newProduct = {
      id: Date.now(),
      name: name.trim(),
      min: Number(min),
      stocks: stocks,
    };
    setProducts([...products, newProduct]);

    if (qtyNumber > 0) {
      const record = {
        id: Date.now(),
        date: new Date().toLocaleString("th-TH"),
        productId: newProduct.id,
        location: location,
        productName: newProduct.name,
        type: "IN",
        amount: qtyNumber,
        detail: "มียอดเริ่มต้น ตำแหน่ง " + location,
      };
      setHistory([record, ...history]);
    }
    notify("เพิ่มสินค้าแล้ว", "success");
    resetForm();
  };

  function deleteProduct(product) {
    const total = getTotalQty(product);

    let message = 'ต้องการลบ "' + product.name + '" หรือไม่?';
    if (total > 0) {
      message =
        message +
        "\n\nสินค้านี้ยังมีของคงเหลือ " +
        total +
        " ชิ้น และจะหายไปจากระบบด้วย";
    }

    if (!window.confirm(message)) {
      return;
    }

    const result = products.filter((item) => {
      return item.id !== product.id;
    });
    setProducts(result);

    // ถ้ากำลังแก้ไขสินค้าตัวที่ลบอยู่ ให้ล้างฟอร์มด้วย
    if (editingId === product.id) {
      resetForm();
    }

    notify("ลบ " + product.name + " แล้ว", "success");
  }

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(1); // ค้นหาใหม่ต้องกลับไปหน้าแรก
  };

  const keyword = search.trim().toLowerCase();
  const searchResult = products.filter((product) => {
    return product.name.toLowerCase().includes(keyword);
  });

  const exportProducts = () => {
    const rows = [["ชื่อสินค้า", "ตำแหน่ง", "จำนวน", "ขั้นต่ำ"]];

    for (const product of products) {
      if (product.stocks.length === 0) {
        rows.push([product.name, "-", 0, product.min]);
      }
      for (const stock of product.stocks) {
        rows.push([product.name, stock.location, stock.qty, product.min]);
      }
    }

    downloadCsv("สินค้า-" + getToday() + ".csv", rows);
  };

  const totalPages = Math.max(1, Math.ceil(searchResult.length / PAGE_SIZE));

  // กันเลขหน้าเกิน เช่นตอนลบสินค้าชิ้นสุดท้ายของหน้าสุดท้าย
  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = searchResult.slice(start, start + PAGE_SIZE);

  return (
    <div className="theme-page">
      <form onSubmit={handleSubmit} className="theme-panel flex flex-wrap gap-2">
        <input
          className="theme-input"
          placeholder="ชื่อสินค้า"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="theme-input"
          type="number"
          min="0"
          placeholder="จำนวนขั้นต่ำ"
          value={min}
          onChange={(e) => setMin(e.target.value)}
        />

        {editingId === null && (
          <>
            <input
              className="theme-input"
              type="number"
              min="0"
              placeholder="จำนวนเริ่มต้น"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
            <select
              className="theme-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              {locations.map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
          </>
        )}

        <button className="theme-button-primary">
          {editingId === null ? "เพิ่มสินค้า" : "บันทึกการแก้ไข"}
        </button>
        {editingId !== null && (
          <button
            type="button"
            className="theme-button-ghost"
            onClick={resetForm}
          >
            ยกเลิก
          </button>
        )}
      </form>

      <div className="flex flex-wrap gap-2">
        <input
          className="theme-input w-full"
          placeholder="ค้นหาชื่อสินค้า"
          value={search}
          onChange={handleSearch}
        />
        <button
          type="button"
          className="theme-button-secondary"
          onClick={exportProducts}
        >
          ส่งออก CSV
        </button>
      </div>

      <div className="theme-table-wrap">
        <table className="theme-table">
        <thead>
          <tr>
            <th>ชื่อสินค้า</th>
            <th>คงเหลือรวม</th>
            <th>ตำแหน่ง</th>
            <th>ขั้นต่ำ</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map((product) => {
            return (
              <tr key={product.id} className="border-t border-slate-200">
                <td className="font-medium text-navy">{product.name}</td>
                <td>{getTotalQty(product)}</td>
                <td>{getLocationText(product)}</td>
                <td>{product.min}</td>
                <td>
                  <button
                    className="theme-link"
                    onClick={() => startEdit(product)}
                  >
                    แก้ไข
                  </button>
                  <button
                    className="theme-link-danger"
                    onClick={() => deleteProduct(product)}
                  >
                    ลบ
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
        </table>
      </div>
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onChange={setPage}
      />
      {searchResult.length === 0 && (
        <p className="theme-empty-state">ไม่พบสินค้าที่ค้นหา</p>
      )}
    </div>
  );
}

export default Products;
