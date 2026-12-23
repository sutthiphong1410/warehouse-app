// จำนวนรวมของสินค้า (บวกทุกตำแหน่ง)
export function getTotalQty(product) {
  let total = 0;
  for (const stock of product.stocks) {
    total = total + stock.qty;
  }
  return total;
}

// จำนวนของสินค้าที่ตำแหน่งนั้น (ถ้าไม่มี คืน 0)
export function getQtyAt(product, location) {
  const stock = product.stocks.find((item) => {
    return item.location === location;
  });
  if (!stock) {
    return 0;
  }
  return stock.qty;
}

// คืนสินค้าตัวใหม่ ที่ยอดในตำแหน่งนั้นเปลี่ยนไป change (+ เพิ่ม, - ลด)
export function changeStock(product, location, change) {
  const newQty = getQtyAt(product, location) + change;

  // เอาตำแหน่งนี้ออกก่อน
  const others = product.stocks.filter((item) => {
    return item.location !== location;
  });

  // ถ้ายังเหลือ ค่อยใส่กลับ (เรียงตามชื่อตำแหน่ง)
  if (newQty > 0) {
    const newStocks = [...others, { location: location, qty: newQty }].sort((a, b) => {
      return a.location.localeCompare(b.location);
    });
    return { ...product, stocks: newStocks };
  }

  // ถ้าเหลือ 0 ก็ไม่ต้องเก็บตำแหน่งนี้
  return { ...product, stocks: others };
}

// ข้อความแสดงตำแหน่ง เช่น "A-02 (50), B-01 (30)"
export function getLocationText(product) {
  if (product.stocks.length === 0) {
    return "-";
  }
  return product.stocks
    .map((stock) => {
      return stock.location + " (" + stock.qty + ")";
    })
    .join(", ");
}


// ใส่เครื่องหมายคำพูดครอบ ถ้าข้อความมี , หรือ " หรือขึ้นบรรทัดใหม่
function escapeCell(value) {
  if (value === undefined || value === null) {
    return "";
  }
  const text = String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return '"' + text.replaceAll('"', '""') + '"';
  }
  return text;
}

// rows คือ array ซ้อน array เช่น [["ชื่อ", "จำนวน"], ["เทปกาว", 8]]
export function downloadCsv(filename, rows) {
  const lines = rows.map((row) => {
    return row.map(escapeCell).join(",");
  });

  // \uFEFF ทำให้ Excel อ่านภาษาไทยออก ถ้าไม่ใส่จะเป็นตัวอักษรเพี้ยน
  const text = "\uFEFF" + lines.join("\r\n");

  const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

export function getToday() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

// ดาวน์โหลดข้อมูลเป็นไฟล์ JSON
export function downloadJson(filename, data) {
  // null, 2 ทำให้ไฟล์จัดย่อหน้าสวย เปิดอ่านด้วยตาได้
  const text = JSON.stringify(data, null, 2);

  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

// ตรวจไฟล์สำรอง ถ้าผิดคืนข้อความบอกสาเหตุ ถ้าถูกคืนข้อความว่าง ""
export function checkBackup(data) {
  if (!data || typeof data !== "object") {
    return "ไฟล์ไม่ใช่ข้อมูลสำรองของระบบนี้";
  }
  if (!Array.isArray(data.products)) {
    return "ไม่พบรายการสินค้าในไฟล์";
  }
  if (!Array.isArray(data.history)) {
    return "ไม่พบประวัติในไฟล์";
  }
  if (!Array.isArray(data.locations)) {
    return "ไม่พบตำแหน่งจัดเก็บในไฟล์";
  }

  for (const code of data.locations) {
    if (typeof code !== "string") {
      return "รหัสตำแหน่งในไฟล์ไม่ถูกต้อง";
    }
  }


  for (const product of data.products) {
    if (
      typeof product.id !== "number" ||
      typeof product.name !== "string" ||
      typeof product.min !== "number" ||
      !Array.isArray(product.stocks)
    ) {
      return "ข้อมูลสินค้าในไฟล์ไม่ถูกต้อง (อาจเป็นไฟล์จากเวอร์ชันเก่า)";
    }

    for (const stock of product.stocks) {
      if (typeof stock.location !== "string" || !Number.isInteger(stock.qty) || stock.qty < 0) {
        return "จำนวนสินค้าในไฟล์ไม่ถูกต้อง";
      }
      if (!data.locations.includes(stock.location)) {
        return "สินค้ามีตำแหน่งที่ไม่อยู่ในรายการตำแหน่ง";
      }
    }
  }

  for (const item of data.history) {
    if (
      typeof item.id !== "number" ||
      typeof item.type !== "string" ||
      typeof item.productName !== "string" ||
      typeof item.amount !== "number"
    ) {
      return "ข้อมูลประวัติในไฟล์ไม่ถูกต้อง";
    }
  }

  return "";
}

// ยอดรวมของแต่ละตำแหน่ง ใช้กับกราฟวงกลม
export function getLocationChartData(products, locations) {
  const data = [];

  for (const location of locations) {
    let total = 0;
    for (const product of products) {
      total = total + getQtyAt(product, location);
    }
    if (total > 0) {
      data.push({ name: location, value: total });
    }
  }
  return data;
}

// นับสินค้าปกติ กับใกล้หมด ใช้กับกราฟโดนัท
export function getStatusChartData(products) {
  let ok = 0;
  let low = 0;

  for (const product of products) {
    if (getTotalQty(product) <= product.min) {
      low = low + 1;
    } else {
      ok = ok + 1;
    }
  }

  if (ok === 0 && low === 0) {
    return [];
  }
  return [
    { name: "ปกติ", value: ok },
    { name: "ใกล้หมด", value: low },
  ];
}

// จำนวนรับเข้า/เบิกออกของแต่ละวัน ย้อนหลัง dayCount วัน ใช้กับกราฟเส้น
export function getDailyChartData(history, dayCount) {
  const days = [];

  // สร้างวันว่าง ๆ ไว้ก่อน เรียงจากเก่าไปใหม่
  for (let i = dayCount - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push({
      key: date.toDateString(),
      label: date.toLocaleDateString("th-TH", { day: "numeric", month: "short" }),
      in: 0,
      out: 0,
    });
  }

  // ไล่ประวัติ แล้วบวกเข้าวันที่ตรงกัน
  for (const item of history) {
    if (item.cancelled) continue; // รายการที่ยกเลิกแล้วไม่นับ
    if (item.type !== "IN" && item.type !== "OUT") continue;

    // item.id คือเวลาที่บันทึก (Date.now())
    const itemKey = new Date(item.id).toDateString();
    const day = days.find((d) => {
      return d.key === itemKey;
    });

    if (day && item.type === "IN") {
      day.in = day.in + item.amount;
    }
    if (day && item.type === "OUT") {
      day.out = day.out + item.amount;
    }
  }

  return days;
}