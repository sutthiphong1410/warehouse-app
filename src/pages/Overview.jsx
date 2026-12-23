import { getQtyAt, getTotalQty } from "../helpers.js";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import StockCharts from "../StockCharts.jsx";

const CARD_ICONS = [
  "fa-solid fa-boxes-stacked",
  "fa-solid fa-cubes",
  "fa-solid fa-warehouse",
  "fa-solid fa-triangle-exclamation",
];
const CARD_TONES = {
  teal: "bg-teal text-white",
  orange: "bg-orange text-navy",
  navy: "bg-navy text-white",
};

function Overview({ products, locations, lowCount, history }) {
  let totalQty = 0;
  for (const product of products) {
    totalQty = totalQty + getTotalQty(product);
  }

  const chartData = products.slice(0, 10).map((product) => {
    return {
      name: product.name,
      qty: getTotalQty(product),
      min: product.min,
    };
  });

  const locationData = locations
    .map((location) => {
      let qty = 0;
      for (const product of products) {
        qty = qty + getQtyAt(product, location);
      }
      return { name: location, qty };
    })
    .sort((a, b) => {
      return b.qty - a.qty;
    })
    .slice(0, 5);

  const lowStockProducts = products
    .filter((product) => {
      return getTotalQty(product) <= product.min;
    })
    .slice(0, 4);

  const healthyCount = products.length - lowCount;
  const healthPercent =
    products.length === 0 ? 0 : Math.round((healthyCount / products.length) * 100);
  const maxLocationQty = Math.max(
    1,
    ...locationData.map((item) => {
      return item.qty;
    }),
  );

  const cards = [
    {
      label: "รายการสินค้า",
      value: products.length.toLocaleString("th-TH"),
      note: "สินค้าทั้งหมดในระบบ",
      tone: "teal",
    },
    {
      label: "จำนวนรวม",
      value: totalQty.toLocaleString("th-TH"),
      note: "หน่วยคงเหลือรวม",
      tone: "orange",
    },
    {
      label: "ตำแหน่งจัดเก็บ",
      value: locations.length.toLocaleString("th-TH"),
      note: "พื้นที่จัดเก็บที่ใช้งาน",
      tone: "teal",
    },
    {
      label: "สินค้าใกล้หมด",
      value: lowCount.toLocaleString("th-TH"),
      note: lowCount > 0 ? "ควรตรวจสอบสต็อก" : "สต็อกอยู่ในเกณฑ์ปกติ",
      tone: "navy",
    },
  ];

  return (
    <div className="mt-4 rounded-3xl bg-dashboard p-3 text-navy sm:p-[22px]">
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="สรุปภาพรวม"
      >
        {cards.map((card, index) => {
          return (
            <article
              key={card.label}
              className={
                "flex min-h-[126px] flex-col justify-between rounded-2xl p-[18px] shadow-[0_10px_24px_rgba(37,43,66,0.08)] " +
                CARD_TONES[card.tone]
              }
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="mb-[7px] text-xs font-medium opacity-85">{card.label}</p>
                  <p className="text-[clamp(24px,2.5vw,32px)] leading-none font-bold tracking-[-0.03em]">
                    {card.value}
                  </p>
                </div>
               <div className="px-3 py-2 bg-white/90 rounded-full">
                 <i
                  className={
                    CARD_ICONS[index] +
                    " inline-flex  shrink-0 items-center justify-center  text-sm text-navy"
                  }
                  aria-hidden="true"
                />
               </div>
              </div>
              <div className="mt-[18px] flex items-center justify-between gap-3 text-[10px] opacity-80">
                <span>{card.note}</span>
                <i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </div>
            </article>
          );
        })}
      </section>

      <section className="mt-4 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
        <article className="rounded-2xl border border-navy/[0.03] bg-white p-4 shadow-[0_8px_22px_rgba(37,43,66,0.055)] sm:p-5">
          <div className="mb-[18px] flex items-center justify-between gap-4">
            <div>
              <p className="mb-[3px] text-[9px] font-bold tracking-[0.14em] text-slate-400">
                STOCK LEVEL
              </p>
              <h2 className="text-[15px] font-bold text-navy">คงเหลือเทียบกับขั้นต่ำ</h2>
            </div>
            <span className="whitespace-nowrap rounded-full bg-[#edf5f6] px-2.5 py-1.5 text-[10px] font-semibold text-teal">
              สูงสุด 10 รายการ
            </span>
          </div>

          {chartData.length === 0 && (
            <div className="flex min-h-[220px] items-center justify-center text-[13px] text-slate-500">
              ยังไม่มีสินค้า
            </div>
          )}

          {chartData.length > 0 && (
            <div className="h-[290px] sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
                >
                  <CartesianGrid
                    stroke="#edf0f4"
                    strokeDasharray="4 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#7b8496", fontSize: 11 }}
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#7b8496", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      border: 0,
                      borderRadius: 12,
                      boxShadow: "0 10px 28px rgba(37, 43, 66, .16)",
                    }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={9}
                    wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                  />
                  <Bar
                    dataKey="qty"
                    name="คงเหลือ"
                    fill="#0f5265"
                    radius={[7, 7, 2, 2]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="min"
                    name="ขั้นต่ำ"
                    fill="#f4be6a"
                    radius={[7, 7, 2, 2]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        <aside className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <article className="rounded-2xl border border-navy/[0.03] bg-white p-5 shadow-[0_8px_22px_rgba(37,43,66,0.055)]">
            <div className="mb-[18px] flex items-center justify-between gap-4">
              <div>
                <p className="mb-[3px] text-[9px] font-bold tracking-[0.14em] text-slate-400">
                  INVENTORY HEALTH
                </p>
                <h2 className="text-[15px] font-bold text-navy">สถานะสินค้า</h2>
              </div>
              <strong className="text-[22px] text-teal">{healthPercent}%</strong>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#edf0f4]">
              <span
                className="block h-full rounded-full bg-teal transition-[width] duration-300"
                style={{ width: healthPercent + "%" }}
              />
            </div>
            <div className="mt-[13px] flex justify-between gap-4 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <i className="size-[7px] rounded-full bg-teal" />
                ปกติ {healthyCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="size-[7px] rounded-full bg-[#e48a4a]" />
                ใกล้หมด {lowCount}
              </span>
            </div>
          </article>

          <article className="rounded-2xl border border-navy/[0.03] bg-white p-5 shadow-[0_8px_22px_rgba(37,43,66,0.055)]">
            <div className="mb-[18px] flex items-center justify-between gap-4">
              <div>
                <p className="mb-[3px] text-[9px] font-bold tracking-[0.14em] text-slate-400">
                  LOCATIONS
                </p>
                <h2 className="text-[15px] font-bold text-navy">สัดส่วนตามตำแหน่ง</h2>
              </div>
            </div>
            {locationData.length === 0 ? (
              <div className="flex min-h-[110px] items-center justify-center text-[13px] text-slate-500">
                ยังไม่มีสต็อก
              </div>
            ) : (
              <div className="grid gap-[15px]">
                {locationData.map((location, index) => {
                  return (
                    <div className="flex items-center gap-[11px]" key={location.name}>
                      <span
                        className={
                          "inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg text-[11px] font-bold " +
                          [
                            "bg-[#fdf0df] text-[#d99b4d]",
                            "bg-[#e9f4f5] text-teal",
                            "bg-[#eeeff5] text-navy",
                          ][index % 3]
                        }
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex justify-between gap-2.5 text-[11px]">
                          <strong className="text-navy">{location.name}</strong>
                          <span className="text-slate-500">
                            {location.qty.toLocaleString("th-TH")} ชิ้น
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-[#edf0f4]">
                          <span
                            className="block h-full rounded-full bg-teal transition-[width] duration-300"
                            style={{
                              width:
                                Math.round((location.qty / maxLocationQty) * 100) +
                                "%",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        </aside>
      </section>

      {lowStockProducts.length > 0 && (
        <section className="mt-4 rounded-2xl border border-navy/[0.03] bg-white p-4 shadow-[0_8px_22px_rgba(37,43,66,0.055)] sm:p-5">
          <div className="mb-[18px] flex items-center justify-between gap-4">
            <div>
              <p className="mb-[3px] text-[9px] font-bold tracking-[0.14em] text-slate-400">
                ATTENTION NEEDED
              </p>
              <h2 className="text-[15px] font-bold text-navy">รายการที่ควรเติมสต็อก</h2>
            </div>
            <span className="whitespace-nowrap rounded-full bg-[#fff0e7] px-2.5 py-1.5 text-[10px] font-semibold text-[#c96e34]">
              {lowCount} รายการ
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {lowStockProducts.map((product) => {
              const qty = getTotalQty(product);
              const fill = product.min === 0 ? 100 : Math.min(100, (qty / product.min) * 100);
              return (
                <div
                  className="flex min-w-0 items-center gap-3 rounded-[13px] border border-[#edf0f4] p-3"
                  key={product.id}
                >
                  <div className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-full border-4 border-orange">
                    <span className="text-[9px] font-bold">{Math.round(fill)}%</span>
                  </div>
                  <div className="min-w-0">
                    <strong className="block truncate text-xs text-navy">
                      {product.name}
                    </strong>
                    <p className="mt-[3px] text-[10px] text-slate-500">
                      คงเหลือ {qty} / ขั้นต่ำ {product.min}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <StockCharts
        products={products}
        locations={locations}
        history={history}
      />
    </div>
  );
}

export default Overview;
