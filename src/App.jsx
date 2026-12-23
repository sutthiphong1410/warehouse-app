import { useState, useEffect } from "react";
import StockInOut from "./pages/StockInOut.jsx";
import History from "./pages/History.jsx";
import Locations from "./pages/Locations.jsx";
import LowStock from "./pages/LowStock.jsx";
import Overview from "./pages/Overview.jsx";
import { getTotalQty } from "./helpers.js";
import Product from "./pages/Product.jsx";
import BackUp from "./pages/BackUp.jsx";

const menus = [
  { name: "ภาพรวม", icon: "fa-solid fa-chart-pie" },
  { name: "สินค้า", icon: "fa-solid fa-boxes-stacked" },
  { name: "รับเข้า / เบิกออก", icon: "fa-solid fa-arrow-right-arrow-left" },
  { name: "ประวัติ", icon: "fa-solid fa-clock-rotate-left" },
  { name: "ตำแหน่งจัดเก็บ", icon: "fa-solid fa-location-dot" },
  { name: "สินค้าใกล้หมด", icon: "fa-solid fa-triangle-exclamation" },
  { name: "สำรองข้อมูล", icon: "fa-solid fa-database" },
];

function App() {
  const [page, setPage] = useState("ภาพรวม");
  const [products, setProducts] = useState(
    loadData("products-v2", [
      {
        id: 1,
        name: "กล่องกระดาษ",
        min: 50,
        stocks: [{ location: "A-01", qty: 120 }],
      },
      {
        id: 2,
        name: "เทปกาว",
        min: 20,
        stocks: [{ location: "A-02", qty: 8 }],
      },
    ]),
  );
  const [history, setHistory] = useState(loadData("history", []));
  const [locations, setLocations] = useState(
    loadData("locations", ["A-01", "A-02", "C-01"]),
  );
  const [message, setMessage] = useState(null);

  const lowStock = products.filter((product) => {
    return getTotalQty(product) <= product.min;
  });

  function getButtonStyle(name) {
    if (name === page) {
      return "app-nav-item-active";
    }     
    return "app-nav-item";
  }

  function loadData(key, defaultValue) {
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error("อ่านข้อมูล " + key + " ไม่ได้", error);
    }
    return defaultValue;
  }

  useEffect(
  () => {
    try {
      localStorage.setItem("products-v2", JSON.stringify(products));
      localStorage.setItem("history", JSON.stringify(history));
      localStorage.setItem("locations", JSON.stringify(locations));
    } catch (error) {
      console.error("บันทึกข้อมูลไม่ได้", error);
      setMessage({
        text: "บันทึกลงเบราว์เซอร์ไม่ได้ พื้นที่อาจเต็ม ควรสำรองข้อมูลไว้",
        type: "error",
      });
    }
  },
  [products, history, locations],
);

  // type คือ "success" หรือ "error" ถ้าไม่ส่งมา จะเป็น "error"
  const notify = (text, type) => {
    setMessage({ text: text, type: type || "error" });
  };

  // ตั้งเวลาซ่อนข้อความหลัง 3 วินาที
  useEffect(
    () => {
      if (message === null) {
        return;
      }
      const timer = setTimeout(() => {
        setMessage(null);
      }, 3000);

      // ถ้ามีข้อความใหม่เข้ามาก่อนครบเวลา ให้ยกเลิกตัวจับเวลาเก่า
      return () => {
        clearTimeout(timer);
      };
    },
    [message],
  );

  return (
    <div className="min-h-screen bg-[#eceff2] p-3 md:p-5">
      {message && (
        <div
          role="status"
          onClick={() => setMessage(null)}
          className={
            "fixed right-4 top-4 z-10 cursor-pointer rounded px-4 py-3 text-white shadow " +
            (message.type === "success" ? "bg-green-700" : "bg-red-700")
          }
        >
          {message.text}
        </div>
      )}

      <div className="mx-auto grid w-full max-w-[1480px] gap-5 rounded-[28px] bg-dashboard p-3 shadow-[0_24px_50px_rgba(25,35,55,0.12)] md:p-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col justify-between self-start overflow-hidden rounded-[20px] bg-navy shadow-[0_8px_22px_rgba(37,43,66,0.08)] lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)]">
          <div className="min-h-0 lg:flex lg:flex-1 lg:flex-col">
            <div className="bg-teal-dark px-4 py-7 text-center text-white">
              <div
                className="mx-auto mb-3 flex size-16 items-center justify-center rounded-full border-[3px] border-white/90 bg-[#1b2832] text-xl font-bold"
                aria-hidden="true"
              >
                <img src="/src/assets/icon.png" alt="" />
              </div>
              <p className="text-sm font-semibold">ระบบจัดการคลังสินค้า</p>
              <p className="mt-1 text-[10px] text-white/70">
                Warehouse Management
              </p>
            </div>

            <nav
              className="grid grid-cols-2 gap-1.5 overflow-y-auto px-2 py-4 sm:grid-cols-3 lg:min-h-0 lg:flex-1 lg:grid-cols-1 lg:px-0 lg:pl-3"
              aria-label="เมนูหลัก"
            >
              {menus.map((item) => {
                return (
                  <button
                    key={item.name}
                    type="button"
                    className={getButtonStyle(item.name)}
                    aria-current={page === item.name ? "page" : undefined}
                    onClick={() => {
                      setPage(item.name);
                    }}
                  >
                    <i
                      className={
                        item.icon +
                        " flex size-5 shrink-0 items-center justify-center rounded-md text-base font-bold"
                      }
                      aria-hidden="true"
                    />
                    <span>{item.name}</span>
                    {item.name === "สินค้าใกล้หมด" && lowStock.length > 0 && (
                      <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        {lowStock.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="m-3 rounded-2xl bg-[#ede7f6] p-4">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-navy/55">
              INVENTORY SUMMARY
            </p>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-navy">{products.length}</p>
                <p className="text-[10px] text-navy/60">รายการสินค้า</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-teal">{locations.length}</p>
                <p className="text-[10px] text-navy/60">ตำแหน่ง</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-2 py-1 md:px-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="mb-1 text-[9px] font-bold tracking-[0.15em] text-slate-500">
                WAREHOUSE DASHBOARD
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-navy">{page}</h1>
            </div>
            <span className="hidden items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-[10px] font-semibold text-slate-500 sm:inline-flex">
              <span className="h-2 w-2 rounded-full bg-teal" />
              ระบบพร้อมใช้งาน
            </span>
          </div>
        {page === "สินค้า" && (
          <Product
            products={products}
            setProducts={setProducts}
            locations={locations}
            notify={notify}
            history={history}
            setHistory={setHistory}
          />
        )}
        {page === "รับเข้า / เบิกออก" && (
          <StockInOut
            products={products}
            setProducts={setProducts}
            history={history}
            setHistory={setHistory}
            locations={locations}
            notify={notify}
          />
        )}
        {page === "ประวัติ" && (
          <History
            history={history}
            setHistory={setHistory}
            products={products}
            setProducts={setProducts}
            locations={locations}
            notify={notify}
          />
        )}
        {page === "ตำแหน่งจัดเก็บ" && (
          <Locations
            locations={locations}
            setLocations={setLocations}
            products={products}
            setProducts={setProducts}
            history={history}
            setHistory={setHistory}
            notify={notify}
          />
        )}
        {page === "สินค้าใกล้หมด" && <LowStock items={lowStock} />}
        {page === "ภาพรวม" && (
          <Overview
            products={products}
            locations={locations}
            lowCount={lowStock.length}
            history={history}
          />
        )}

        {page === "สำรองข้อมูล" && (
          <BackUp
            products={products}
            history={history}
            locations={locations}
            setProducts={setProducts}
            setHistory={setHistory}
            setLocations={setLocations}
            notify={notify}
          />
        )}
        </main>
      </div>
    </div>
  );
}

export default App;
