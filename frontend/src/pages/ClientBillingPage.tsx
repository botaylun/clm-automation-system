import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Zap, Tag, Calendar, Banknote } from "lucide-react";

type Bill = {
  id: number;
  room_id: number;
  thang_nam: string;
  tong_tien: number;
  trang_thai: string;
};

export function ClientBillingPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  useEffect(() => {
    const fetchBills = async () => {
      try {
        const res = await api.get("/bills/");
        setBills(res.data);
      } catch (err) {
        console.error("Lỗi lấy danh sách hoá đơn", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBills();
  }, []);

  return (
    <div className="p-6 max-w-xl mx-auto pb-24 space-y-6">
      <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary/20 text-primary rounded-1xl flex items-center justify-center rounded-2xl">
             <Zap size={24} />
          </div>
          <div>
             <h2 className="text-2xl font-black text-slate-800">Hoá đơn điện nước</h2>
             <p className="text-slate-500 font-medium text-sm">Thanh toán đúng hạn để tránh gián đoạn dịch vụ.</p>
          </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-400">Đang tải hoá đơn...</div>
      ) : bills.length === 0 ? (
        <div className="glass-card p-8 text-center flex flex-col items-center">
            <Zap className="text-slate-300 mb-4" size={40} />
            <h3 className="font-bold text-slate-700 mb-1">Ban Quản Lý chưa gửi hoá đơn</h3>
            <p className="text-sm text-slate-500">Hoá đơn sẽ xuất hiện ở đây vào đầu mỗi tháng.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bills.map((bill) => (
            <div key={bill.id} className="glass-card p-5">
               <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/50">
                  <div className="flex items-center gap-2">
                     <Calendar className="text-slate-400" size={18} />
                     <span className="font-bold text-slate-700">Kì: {bill.thang_nam}</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    bill.trang_thai === "Đã thanh toán" ? "text-emerald-600 bg-emerald-50 border-emerald-200 border-dashed" :
                    "text-rose-600 bg-rose-50 border-rose-200 border-dashed"
                  }`}>
                    {bill.trang_thai}
                  </span>
               </div>
               
               <div className="flex justify-between items-center">
                  <div>
                    <span className="flex items-center gap-1 text-slate-500 text-sm font-medium"><Tag size={14} /> Tổng cần trả</span>
                    <span className="font-black text-2xl text-slate-800">{bill.tong_tien.toLocaleString()}đ</span>
                  </div>
                  {bill.trang_thai !== "Đã thanh toán" && (
                    <button onClick={() => setSelectedBill(bill)} className="px-5 py-2.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 flex items-center gap-2 hover:bg-primary/90 transition-all">
                       <Banknote size={18} /> Chuyển khoản
                    </button>
                  )}
               </div>
            </div>
          ))}
        </div>
      )}

      {selectedBill && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 pb-0 sm:pb-4">
             <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedBill(null)}></div>
             <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm relative z-10 shadow-2xl p-8 animate-in slide-in-from-bottom-5">
                 <h3 className="text-2xl font-black text-slate-800 mb-6 text-center">Thông tin thanh toán</h3>
                 
                 <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6 text-center space-y-4">
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Ngân hàng</p>
                        <p className="text-lg font-black text-slate-800">MB Bank</p>
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Số tài khoản</p>
                        <p className="text-2xl font-black text-primary tracking-wider">0123456789</p>
                     </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Chủ tài khoản</p>
                        <p className="text-lg font-bold text-slate-700">NGUYEN VAN QUAN LY</p>
                     </div>
                     <div className="pt-2 border-t border-slate-200">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nội dung CK</p>
                        <p className="text-sm font-bold text-rose-500">P{selectedBill.room_id} HD {selectedBill.thang_nam.replace('/','')}</p>
                     </div>
                 </div>

                 <button onClick={() => setSelectedBill(null)} className="w-full py-3.5 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors">
                     Đóng
                 </button>
             </div>
          </div>
      )}
    </div>
  );
}
