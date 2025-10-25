import { FaLongArrowAltLeft } from "react-icons/fa";
import { FaLongArrowAltRight } from "react-icons/fa";

const LongArrowAltLeft = FaLongArrowAltLeft as unknown as React.FC;
const LongArrowAltRight = FaLongArrowAltRight as unknown as React.FC;

interface PaginationProps {
  currentPage: number;
  currentPerPage: number;
  totalPages: number;
  setCurrentPage: (page: number) => void;
  setCurrentPerPage: (limit: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  setCurrentPage,
  setCurrentPerPage,
  currentPerPage
}) => {
  const perPageOptions = [10, 20, 50, 100];

  const generatePages = () => {
  const range: (number | string)[] = [];
  const total = totalPages;
  const current = currentPage;
  const delta = 2; // รอบ currentPage

  if (total <= 7) {
    // แสดงทั้งหมด
    for (let i = 1; i <= total; i++) range.push(i);
  } else {
    const left = Math.max(2, current - delta);
    const right = Math.min(total - 1, current + delta);

    range.push(1); // หน้าแรก

    if (left > 2) {
      range.push("...");
    } else {
      // กรณีใกล้หน้าแรก ไม่ต้องมี ...
      for (let i = 2; i < left; i++) range.push(i);
    }

    for (let i = left; i <= right; i++) range.push(i);

    if (right < total - 1) {
      range.push("...");
    } else {
      // กรณีใกล้หน้าสุดท้าย
      for (let i = right + 1; i < total; i++) range.push(i);
    }

    range.push(total); // หน้าสุดท้าย
  }

  return range;
};


  const pages = generatePages();

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-6">
      {/* Per Page Selector */}
      <div className="flex items-center gap-2">
        <span className="text-sm">Show:</span>
        <select
          className="border rounded-md px-3 py-1 text-sm"
          onChange={(e) => setCurrentPerPage(Number(e.target.value))}
          value={currentPerPage}
        >
          {perPageOptions.map((num) => (
            <option key={num} value={num}>
              {num} list
            </option>
          ))}
        </select>
      </div>

      {/* Pagination Buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          className="px-3 py-1 rounded-md border text-sm cursor-pointer"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          <LongArrowAltLeft />
        </button>

        {pages.map((page, idx) => {
            const key = typeof page === "number" ? page : `dots-${idx}`;
            return page === "..." ? (
                <span key={key} className="px-2 text-sm">
                    ...
                </span>
            ) : (
                <button
                    key={key}
                    className={`px-3 py-1 rounded-md text-sm border cursor-pointer ${
                        currentPage === page
                        ? "bg-card-theme"
                        : "bg-theme"
                    }`}
                    onClick={() => setCurrentPage(Number(page))}
                >
                    {page}
                </button>
            );
        })}


        <button
          className="px-3 py-1 rounded-md border text-sm cursor-pointer"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          <LongArrowAltRight />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
