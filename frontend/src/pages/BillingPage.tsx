import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Zap, Tag, Calendar, Plus, X, Check } from "lucide-react";

type Bill = {
  id: number;
  room_id: number;
  thang_nam: string;
  tong_tien: number;
  trang_thai: string;
};

export function BillingPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ room_id: "", thang_nam: "", tong_tien: "" });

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

  useEffect(() => {
    fetchBills();
  }, []);

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/bills/calculate", {
        room_id: Number(formData.room_id),
        thang_nam: formData.thang_nam,
        tong_tien: parseFloat(formData.tong_tien),
      });
      setShowModal(false);
      setFormData({ room_id: "", thang_nam: "", tong_tien: "" });
      fetchBills();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.detail || "Không thể tạo hoá đơn.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full relative h-full">
      <div className="flex justify-between items-center mb-8">
         <h2 className="text-3xl font-black text-slate-800">Quản lý Hoá Đơn</h2>
         <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center gap-2">
            <Plus size={20} /> Chốt Điện Nước
         </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-400">Đang tải danh sách...</div>
      ) : bills.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 text-center flex flex-col items-center">
            <Zap className="text-slate-300 mb-4" size={48} />
            <h3 className="text-xl font-bold text-slate-700 mb-2">Chưa có hoá đơn nào</h3>
            <p className="text-slate-500 mb-6">Thêm hoá đơn tiền điện, tiền nước hàng tháng cho khách thuê tại đây.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {bills.map((bill) => (
            <div key={bill.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                     <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center">
                         <Zap className="text-amber-500" size={24} />
                     </div>
                     <div>
                        <h3 className="text-xl font-black text-slate-800">Hoá Đơn Phòng {bill.room_id}</h3>
                        <p className="text-slate-500 font-medium text-sm flex items-center gap-1">
                           <Calendar size={14} /> Kì: {bill.thang_nam}
                        </p>
                     </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    bill.trang_thai === "Đã thanh toán" ? "text-emerald-600 bg-emerald-50 border-emerald-200" :
                    "text-rose-600 bg-rose-50 border-rose-200"
                  }`}>
                    {bill.trang_thai}
                  </span>
               </div>
               
               <div className="bg-slate-50 rounded-2xl p-4 flex justify-between items-center mt-6 border border-slate-100">
                  <span className="text-slate-500 text-sm font-medium flex items-center gap-2"><Tag size={16} /> Tổng thu:</span>
                  <span className="font-black text-lg text-slate-800">{bill.tong_tien.toLocaleString()}đ</span>
               </div>
            </div>
          ))}
        </div>
      )}

      {/* modal create bill */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
           <div className="bg-white rounded-3xl w-full max-w-md relative z-10 shadow-2xl p-8">
               <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-black text-slate-800">Chốt Điện Nước</h3>
                  <button onClick={() => setShowModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">
                     <X size={18} />
                  </button>
               </div>
               
               <form onSubmit={handleCreateBill} className="space-y-4">
                   <div className="space-y-1.5 focus-within:text-primary">
                      <label className="text-sm font-bold text-slate-700">ID Phòng</label>
                      <input required type="number" min="1" value={formData.room_id} onChange={e=>setFormData({...formData, room_id: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" placeholder="ID của phòng" />
                   </div>
                   <div className="space-y-1.5 focus-within:text-primary">
                      <label className="text-sm font-bold text-slate-700">Kì thanh toán (MM/YYYY)</label>
                      <input required type="text" value={formData.thang_nam} onChange={e=>setFormData({...formData, thang_nam: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" placeholder="10/2026" />
                   </div>
                   <div className="space-y-1.5 focus-within:text-primary">
                      <label className="text-sm font-bold text-slate-700">Tổng tiền thu (VNĐ)</label>
                      <input required type="number" min="0" step="1000" value={formData.tong_tien} onChange={e=>setFormData({...formData, tong_tien: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" placeholder="950000" />
                   </div>

                   <button disabled={submitting} type="submit" className="w-full mt-4 py-3.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors flex justify-center items-center gap-2">
                       {submitting ? 'Đang gửi...' : <><Check size={18} /> Lưu & Bắn Gửi n8n Email</>}
                   </button>
               </form>
           </div>
        </div>
      )}
    </div>
  );
}
