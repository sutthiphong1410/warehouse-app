import {
  PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import {
  getLocationChartData, getStatusChartData, getDailyChartData,
} from "./helpers.js";
import { useState } from "react";

const COLORS = ["#0f5265", "#f4be6a", "#252b42", "#7096a2", "#d99750", "#7d8294"];
const STATUS_COLORS = ["#0f5265", "#e48a4a"];

function RangeButtons({ range, onChange }) {
  const options = [7, 30, 90];

  return (
    <div className="flex gap-1">
      {options.map((days) => {
        let style =
          "cursor-pointer rounded-lg border border-[#dce2e8] bg-white px-2.5 py-1.5 text-[11px] text-[#667085]";
        if (days === range) {
          style =
            "cursor-pointer rounded-lg border border-teal bg-teal px-2.5 py-1.5 text-[11px] text-white";
        }

        return (
          <button
            type="button"
            key={days}
            className={style}
            onClick={() => onChange(days)}
          >
            {days} วัน
          </button>
        );
      })}
    </div>
  );
}

// กล่องครอบกราฟ ถ้าไม่มีข้อมูลให้ขึ้นข้อความแทน
function ChartCard({ title, actions, isEmpty, wide, children }) {
  let style =
    "min-w-0 rounded-2xl border border-navy/[0.03] bg-white p-4 shadow-[0_8px_22px_rgba(37,43,66,0.055)] sm:p-5";
  if (wide) {
    style = style + " md:col-span-2";
  }

  return (
    <div className={style}>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-navy">{title}</h2>
        {actions}
      </div>
      {isEmpty && (
        <p className="flex min-h-[110px] items-center justify-center text-[13px] text-slate-500">
          ยังไม่มีข้อมูล
        </p>
      )}
      {!isEmpty && <div className="h-[270px]">{children}</div>}
    </div>
  );
}
// กราฟวงกลม/โดนัท ใช้ซ้ำได้ทั้งสองแบบ
function DonutChart({ data, colors }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={54} outerRadius={90} label>
          {data.map((entry, index) => {
            return <Cell key={entry.name} fill={colors[index % colors.length]} />;
          })}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

function getLabelInterval(range) {
  if (range === 7) return 0;
  if (range === 30) return 4;
  return 14;
}

function StockCharts({ products, locations, history }) {
  const locationData = getLocationChartData(products, locations);
  const statusData = getStatusChartData(products);
  const [range, setRange] = useState(7);
  const dailyData = getDailyChartData(history, range);

  // มีการเคลื่อนไหวอย่างน้อย 1 วันหรือไม่
  const hasMovement = dailyData.some((day) => {
    return day.in > 0 || day.out > 0;
  });

  return (
    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
      <ChartCard title="สัดส่วนสินค้าตามตำแหน่ง (ชิ้น)" isEmpty={locationData.length === 0}>
        <DonutChart data={locationData} colors={COLORS} />
      </ChartCard>

      <ChartCard title="สถานะสต็อก (รายการสินค้า)" isEmpty={statusData.length === 0}>
        <DonutChart data={statusData} colors={STATUS_COLORS} />
      </ChartCard>

        <ChartCard
            title={"รับเข้า / เบิกออก " + range + " วันล่าสุด (ชิ้น)"}
            actions={<RangeButtons range={range} onChange={setRange} />}
            isEmpty={!hasMovement}
            wide
        >
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyData}>
            <CartesianGrid stroke="#edf0f4" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="label"
              interval={getLabelInterval(range)}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#7f889b", fontSize: 11 }}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#7f889b", fontSize: 11 }}
            />
            <Tooltip contentStyle={{ border: 0, borderRadius: 12 }} />
            <Legend />
            <Line type="monotone" dataKey="in" name="รับเข้า" stroke="#0f5265" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="out" name="เบิกออก" stroke="#f0a45b" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

export default StockCharts;