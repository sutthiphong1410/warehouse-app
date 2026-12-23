function Pagination({ page, totalPages, onChange }) {
  // มีหน้าเดียว ไม่ต้องแสดงปุ่ม
  if (totalPages <= 1) {
    return null;
  }

  const buttonStyle =
    "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-navy transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="mt-3 flex items-center justify-center gap-3">
      <button className={buttonStyle} disabled={page === 1} onClick={() => onChange(page - 1)}>
        ก่อนหน้า
      </button>
      <span className="text-xs text-slate-500">หน้า {page} / {totalPages}</span>
      <button className={buttonStyle} disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        ถัดไป
      </button>
    </div>
  );
}

export default Pagination;