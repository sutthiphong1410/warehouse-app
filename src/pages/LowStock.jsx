import { getTotalQty, getLocationText } from "../helpers.js";

function LowStock({ items }) {
  if (items.length === 0) {
    return (
      <div className="theme-page flex items-center gap-3 rounded-2xl border border-teal/15 bg-white p-5">
        <i className="fa-solid fa-circle-check text-2xl text-teal" aria-hidden="true" />
        <p className="font-semibold text-teal">สินค้าทุกรายการยังเพียงพอ</p>
      </div>
    );
  }

  return (
    <div className="theme-page">
      {items.map((product) => {
        return (
          <div
            key={product.id}
            className="flex items-center gap-3 rounded-2xl border border-orange/30 bg-white p-4 shadow-[0_8px_22px_rgba(37,43,66,0.05)]"
          >
            <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange/30 font-bold text-[#b66d24]">
              <i className="fa-solid fa-triangle-exclamation" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold text-navy">{product.name}</p>

              <p className="text-sm text-orange-700">
                คงเหลือ {getTotalQty(product)} (ขั้นต่ำ {product.min})
              </p>
              <p className="mt-1 text-xs text-slate-500">
                ตำแหน่ง: {getLocationText(product)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default LowStock;
