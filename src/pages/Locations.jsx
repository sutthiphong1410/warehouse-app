import { useState } from "react";
import { getQtyAt, changeStock } from "../helpers.js";

function Locations({
  locations,
  setLocations,
  products,
  setProducts,
  history,
  setHistory,
  notify,
}) {
  const [code, setCode] = useState("");
  const [moveProductId, setMoveProductId] = useState("");
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [moveAmount, setMoveAmount] = useState("");

  // สินค้าที่เลือกในฟอร์มย้าย
  const moveProduct = products.find((item) => {
    return item.id === Number(moveProductId);
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const newCode = code.trim().toUpperCase();

    if (newCode === "") {
      notify("กรุณากรอกรหัสตำแหน่ง");
      return;
    }
    if (locations.includes(newCode)) {
      notify("มีตำแหน่งนี้แล้ว");
      return;
    }

    setLocations([...locations, newCode]);
    setCode("");
  };

  function deleteLocation(codeToDelete) {
    const hasProduct = products.some((product) => {
      return getQtyAt(product, codeToDelete) > 0;
    });
    if (hasProduct) {
      notify("ลบไม่ได้ เพราะยังมีสินค้าอยู่ในตำแหน่งนี้");
      return;
    }

    if (!window.confirm("ต้องการลบตำแหน่ง " + codeToDelete + " หรือไม่?")) {
      return;
    }

    const result = locations.filter((item) => {
      return item !== codeToDelete;
    });
    setLocations(result);
  }

  const handleMove = (event) => {
    event.preventDefault();

    const number = Number(moveAmount);

    if (!moveProduct) {
      notify("กรุณาเลือกสินค้า");
      return;
    }
    if (fromLocation === "" || toLocation === "") {
      notify("กรุณาเลือกตำแหน่งต้นทางและปลายทาง");
      return;
    }
    if (fromLocation === toLocation) {
      notify("ต้นทางและปลายทางต้องไม่ใช่ที่เดียวกัน");
      return;
    }
    if (!Number.isInteger(number) || number <= 0) {
      notify("จำนวนต้องเป็นจำนวนเต็มมากกว่า 0");
      return;
    }

    const available = getQtyAt(moveProduct, fromLocation);
    if (number > available) {
      notify("ที่ " + fromLocation + " มีแค่ " + available);
      return;
    }

    // ลดที่ต้นทาง แล้วเพิ่มที่ปลายทาง
    const afterTake = changeStock(moveProduct, fromLocation, -number);
    const afterMove = changeStock(afterTake, toLocation, number);

    const newProducts = products.map((item) => {
      if (item.id === afterMove.id) {
        return afterMove;
      }
      return item;
    });
    setProducts(newProducts);

    const record = {
      id: Date.now(),
      date: new Date().toLocaleString("th-TH"),
      productId: moveProduct.id,
      from: fromLocation,
      to: toLocation,
      productName: moveProduct.name,
      type: "MOVE",
      amount: number,
      detail: fromLocation + " → " + toLocation,
    };
    setHistory([record, ...history]);

    setMoveAmount("");
    setFromLocation("");
    notify(
      "ย้าย " +
        moveProduct.name +
        " " +
        number +
        " ชิ้น " +
        fromLocation +
        " → " +
        toLocation,
      "success",
    );
  };

  // ตำแหน่งต้นทางที่เลือกได้ คือตำแหน่งที่สินค้านี้มีของอยู่
  let fromOptions = [];
  if (moveProduct) {
    fromOptions = moveProduct.stocks;
  }

  const handleMoveAll = () => {
    if (!moveProduct || fromLocation === "") {
      notify("กรุณาเลือกสินค้าและตำแหน่งต้นทางก่อน");
      return;
    }
    setMoveAmount(getQtyAt(moveProduct, fromLocation));
  };

  return (
    <div className="theme-page">
      <form onSubmit={handleSubmit} className="theme-panel flex gap-2">
        <input
          className="theme-input"
          placeholder="เช่น C-01"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button className="theme-button-primary">เพิ่มตำแหน่ง</button>
      </form>

      <form onSubmit={handleMove} className="theme-panel overflow-hidden">
        <div className="-m-4 mb-4 flex items-center gap-3 bg-teal px-4 py-3 text-white">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/15">
            <i
              className="fa-solid fa-arrow-right-arrow-left"
              aria-hidden="true"
            />
          </span>
          <div>
            <p className="text-[9px] font-bold tracking-[0.14em] text-white/60">
              STOCK TRANSFER
            </p>
            <h2 className="text-sm font-semibold">ย้ายสินค้า</h2>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_0.8fr]">
          <label className="grid gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              สินค้า
            </span>
            <select
              className="theme-input w-full"
              value={moveProductId}
              onChange={(e) => {
                setMoveProductId(e.target.value);
                setFromLocation("");
              }}
            >
              <option value="">เลือกสินค้า</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              จากตำแหน่ง
            </span>
            <select
              className="theme-input w-full"
              value={fromLocation}
              onChange={(e) => setFromLocation(e.target.value)}
            >
              <option value="">เลือกต้นทาง</option>
              {fromOptions.map((stock) => (
                <option key={stock.location} value={stock.location}>
                  {stock.location} (มี {stock.qty})
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              ไปตำแหน่ง
            </span>
            <select
              className="theme-input w-full"
              value={toLocation}
              onChange={(e) => setToLocation(e.target.value)}
            >
              <option value="">เลือกปลายทาง</option>
              {locations.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5">
            <div className="flex justify-between">
              <span className="text-[11px] font-medium text-slate-500">
                จำนวน
              </span>
              <button
                type="button"
                className="border-b text-blue-500 cursor-pointer text-sm hover:text-blue-600"
                onClick={handleMoveAll}
              >
                ค่าสูงสุด
              </button>
            </div>
            <input
              className="theme-input w-full"
              type="number"
              min="1"
              placeholder="0"
              value={moveAmount}
              onChange={(e) => setMoveAmount(e.target.value)}
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          <button className="theme-button-primary">
            <i className="fa-solid fa-right-left mr-2" aria-hidden="true" />
            ยืนยันการย้าย
          </button>
        </div>
      </form>

      <div className="grid gap-3 md:grid-cols-3">
        {locations.map((location) => {
          // สินค้าที่มีของอยู่ในตำแหน่งนี้
          const items = products.filter((product) => {
            return getQtyAt(product, location) > 0;
          });

          return (
            <div key={location} className="theme-panel">
              <div className="mb-3 flex items-center gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 font-bold text-teal">
                  <i className="fa-solid fa-location-dot" aria-hidden="true" />
                </span>
                <h2 className="font-bold text-navy">{location}</h2>
              </div>
              {items.map((product) => {
                return (
                  <p
                    key={product.id}
                    className="border-t border-slate-100 py-2 text-sm text-slate-600"
                  >
                    {product.name}: {getQtyAt(product, location)}
                  </p>
                );
              })}
              {items.length === 0 && (
                <div>
                  <p className="text-slate-500">ว่าง</p>
                  <div className="flex justify-end">
                    <button
                      className="theme-link-danger text-red-600 mt-2 bg-red-300 p-2 cursor-pointer hover:bg-red-200"
                      onClick={() => deleteLocation(location)}
                    >
                      ลบตำแหน่งนี้
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Locations;
