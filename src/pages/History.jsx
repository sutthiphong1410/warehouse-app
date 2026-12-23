import { useState } from "react";
import { downloadCsv, getToday, getQtyAt, changeStock } from "../helpers.js";
import Pagination from "../Pagination.jsx";

function History({
  history,
  setHistory,
  products,
  setProducts,
  locations,
  notify,
}) {
  const [filter, setFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20; // จำนวนรายการต่อหน้า

  const filteredHistory = history.filter((item) => {
    if (filter !== "ALL" && item.type !== filter) {
      return false;
    }
    if (
      search &&
      !item.productName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  function getTypeName(type) {
    if (type === "IN") return "รับเข้า";
    if (type === "OUT") return "เบิกออก";
    if (type === "MOVE") return "ย้ายตำแหน่ง";
    if (type === "CANCEL") return "ยกเลิกรายการ";
    return "ปรับยอด";
  }

  function getAmountText(item) {
    if (item.type === "ADJUST" && item.amount > 0) {
      return "+" + item.amount;
    }
    return item.amount;
  }

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleFilter = (event) => {
    setFilter(event.target.value);
    setPage(1);
  };

  function cancelRecord(record) {
    const product = products.find((item) => {
      return item.id === record.productId;
    });
    if (!product) {
      notify("สินค้านี้ถูกลบไปแล้ว ยกเลิกรายการไม่ได้");
      return;
    }

    // รายการที่ต้องทำตรงข้าม (change เป็นบวก = เพิ่ม, ลบ = ลด)
    let steps = [];
    if (record.type === "IN") {
      steps = [{ location: record.location, change: -record.amount }];
    }
    if (record.type === "OUT") {
      steps = [{ location: record.location, change: record.amount }];
    }
    if (record.type === "ADJUST") {
      steps = [{ location: record.location, change: -record.amount }];
    }
    if (record.type === "MOVE") {
      steps = [
        { location: record.to, change: -record.amount },
        { location: record.from, change: record.amount },
      ];
    }

    // ตรวจทุกขั้นก่อนลงมือ
    for (const step of steps) {
      if (!locations.includes(step.location)) {
        notify("ตำแหน่ง " + step.location + " ถูกลบไปแล้ว ยกเลิกรายการไม่ได้");
        return;
      }
      const have = getQtyAt(product, step.location);
      if (have + step.change < 0) {
        notify(
          "ยกเลิกไม่ได้ เพราะที่ " +
            step.location +
            " มี " +
            have +
            " แต่ต้องหักออก " +
            -step.change +
            " (อาจถูกเบิกหรือย้ายไปแล้ว)",
        );
        return;
      }
    }

    const question =
      "ยกเลิก" +
      getTypeName(record.type) +
      ' "' +
      record.productName +
      '" หรือไม่?\n' +
      "ระบบจะสร้างรายการตรงข้ามให้ และยอดคงเหลือจะเปลี่ยนตาม";
    if (!window.confirm(question)) {
      return;
    }

    // ทำตรงข้ามทีละขั้น
    let updated = product;
    for (const step of steps) {
      updated = changeStock(updated, step.location, step.change);
    }
    const newProducts = products.map((item) => {
      if (item.id === updated.id) {
        return updated;
      }
      return item;
    });
    setProducts(newProducts);

    // ทำเครื่องหมายรายการเดิม แล้วเพิ่มรายการยกเลิกไว้บนสุด
    const marked = history.map((item) => {
      if (item.id === record.id) {
        return { ...item, cancelled: true };
      }
      return item;
    });

    let cancelAmount = record.amount;
    if (record.type === "ADJUST") {
      cancelAmount = -record.amount;
    }

    const cancelRecordItem = {
      id: Date.now(),
      date: new Date().toLocaleString("th-TH"),
      productName: record.productName,
      type: "CANCEL",
      amount: cancelAmount,
      detail: "ยกเลิก" + getTypeName(record.type) + " (" + record.date + ")",
    };
    setHistory([cancelRecordItem, ...marked]);

    notify("ยกเลิกรายการแล้ว", "success");
  }

  const exportHistory = () => {
    const rows = [["เวลา", "ประเภท", "สินค้า", "จำนวน", "รายละเอียด", "สถานะ"]];

    for (const item of filteredHistory) {
      rows.push([
        item.date,
        getTypeName(item.type),
        item.productName,
        item.amount,
        item.detail || "",
        item.cancelled ? "ยกเลิกแล้ว" : "",
      ]);
    }

    downloadCsv("ประวัติ-" + getToday() + ".csv", rows);
  };

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));

  // กันเลขหน้าเกิน เช่นตอนกู้คืนข้อมูลที่มีรายการน้อยกว่าเดิม
  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filteredHistory.slice(start, start + PAGE_SIZE);

  if (history.length === 0) {
    return <p className="theme-page theme-empty-state">ยังไม่มีประวัติ</p>;
  }

  return (
    <div className="theme-page">
      <div className="theme-panel flex flex-wrap gap-2">
        <input
          className="theme-input"
          placeholder="ค้นหาสินค้า"
          value={search}
          onChange={handleSearch}
        />
        <select className="theme-input" value={filter} onChange={handleFilter}>
          <option value="ALL">ทุกประเภท</option>
          <option value="IN">รับเข้า</option>
          <option value="OUT">เบิกออก</option>
          <option value="ADJUST">ปรับยอด</option>
          <option value="MOVE">ย้ายตำแหน่ง</option>
          <option value="CANCEL">ยกเลิกรายการ</option>
        </select>
        <button
          type="button"
          className="theme-button-secondary"
          onClick={exportHistory}
        >
          ส่งออก CSV
        </button>
      </div>

      <div className="theme-table-wrap">
        <table className="theme-table">
        <thead>
          <tr>
            <th>เวลา</th>
            <th>ประเภท</th>
            <th>สินค้า</th>
            <th>จำนวน</th>
            <th>รายละเอียด</th>
            <th>สถานะ</th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map((item) => {
            let rowStyle = "border-t border-slate-200";
            if (item.cancelled) {
              rowStyle = rowStyle + " text-slate-400";
            }

            const productExists = products.some((p) => {
              return p.id === item.productId;
            });

            return (
              <tr key={item.id} className={rowStyle}>
                <td>{item.date}</td>
                <td>
                  <span className="whitespace-nowrap rounded-full bg-teal/10 px-2.5 py-1 text-[11px] font-semibold text-teal">
                    {getTypeName(item.type)}
                  </span>
                </td>
                <td className="font-medium text-navy">{item.productName}</td>
                <td>{getAmountText(item)}</td>
                <td>{item.detail || "-"}</td>
                <td>
                  {item.cancelled && "ยกเลิกแล้ว"}
                  {!item.cancelled &&
                    productExists &&
                    item.productId &&
                    item.type !== "CANCEL" && (
                      <button
                        className="theme-link-danger"
                        onClick={() => cancelRecord(item)}
                      >
                        ยกเลิกรายการ
                      </button>
                    )}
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

      {filteredHistory.length === 0 && (
        <p className="theme-empty-state">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
      )}
    </div>
  );
}

export default History;
