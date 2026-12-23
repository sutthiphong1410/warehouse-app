import { downloadJson, checkBackup, getToday } from "../helpers.js";

function Backup({ products, history, locations, setProducts, setHistory, setLocations, notify }) {
  const handleBackup = () => {
    const data = {
      app: "warehouse-app",
      exportedAt: new Date().toISOString(),
      products: products,
      history: history,
      locations: locations,
    };
    downloadJson("สำรองคลังสินค้า-" + getToday() + ".json", data);
    notify("ดาวน์โหลดไฟล์สำรองแล้ว", "success");
  };

  const handleRestore = async (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    // อ่านไฟล์เป็นข้อความ แล้วแปลงเป็นข้อมูล
    let data;
    try {
      const text = await file.text();
      data = JSON.parse(text);
    } catch (error) {
      notify("อ่านไฟล์ไม่ได้ ไฟล์อาจเสียหายหรือไม่ใช่ไฟล์ .json");
      event.target.value = "";
      return;
    }

    const problem = checkBackup(data);
    if (problem) {
      notify(problem);
      event.target.value = "";
      return;
    }

    const message =
      "กู้คืนข้อมูลจากไฟล์นี้?\n" +
      "สินค้า " + data.products.length + " รายการ, " +
      "ประวัติ " + data.history.length + " รายการ, " +
      "ตำแหน่ง " + data.locations.length + " แห่ง\n\n" +
      "ข้อมูลปัจจุบันจะถูกแทนที่ทั้งหมด";

    if (window.confirm(message)) {
      setProducts(data.products);
      setHistory(data.history);
      setLocations(data.locations);
      notify("กู้คืนข้อมูลแล้ว", "success");
    }

    // ล้างช่องเลือกไฟล์ เพื่อให้เลือกไฟล์เดิมซ้ำได้อีก
    event.target.value = "";
  };

  return (
    <div className="theme-page grid max-w-3xl gap-4 md:grid-cols-2">
      <div className="theme-panel flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 font-bold text-teal">
          <i className="fa-solid fa-download" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-navy">สำรองข้อมูล</h2>
          <p className="my-2 text-sm leading-6 text-slate-500">
            ดาวน์โหลดสินค้า ประวัติ และตำแหน่งทั้งหมดเป็นไฟล์เดียว เก็บไว้ในที่ปลอดภัย
          </p>
          <button className="theme-button-primary" onClick={handleBackup}>
            ดาวน์โหลดไฟล์สำรอง
          </button>
        </div>
      </div>

      <div className="theme-panel flex items-start gap-3">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange/30 font-bold text-[#b66d24]">
          <i className="fa-solid fa-upload" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-navy">กู้คืนข้อมูล</h2>
          <p className="my-2 text-sm leading-6 text-slate-500">
            เลือกไฟล์สำรอง (.json) ข้อมูลปัจจุบันจะถูกแทนที่ด้วยข้อมูลในไฟล์
          </p>
          <input
            className="mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-teal file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
            type="file"
            accept=".json,application/json"
            onChange={handleRestore}
          />
        </div>
      </div>
    </div>
  );
}

export default Backup;