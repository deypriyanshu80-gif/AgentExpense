import { useState } from "react";
import { Pencil, Check, X } from "lucide-react"
export default function SummaryCards({monthlyBudget,currentMonthSpent,onUpdateBudget}){
    //for editing monthlybudget
    const [budget,setBudget]=useState('');
const [error,setError]=useState('');
const [loading,setLoading]=useState(false);
const[edit,setEdit]=useState(false);
const remaining = Math.round((monthlyBudget - currentMonthSpent) * 100) / 100;
  const isOverBudget = remaining < 0;
//starting to edit
const startEdit=()=>{
    setBudget(String(monthlyBudget));
    
    setError('');
    setEdit(true);
}
//after editing
const editFinish=async(e)=>{
    e.preventDefault();
    setError('');
    
    setEdit(false);
    try{
        //check if the updated budget is valid
        const update=Number(budget);
        if(budget.trim() === '' || !(Number.isFinite(update)) || update < 0)
        {
            setError("Enter a proper positive value");
            return;
        
        }    
        await onUpdateBudget(update);
        }
    catch(err)
    {

        setError(err.response?.data?.message||'loading cards failed');
}
finally{
    setLoading(false);
}
};

return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Spent */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          Spent
        </p>
        <p className="text-2xl font-bold mt-1 text-slate-100">
          ₹{currentMonthSpent}
        </p>
        <p className="text-xs text-slate-400 mt-0.5">This month</p>
      </div>

      {/* Monthly Budget */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          Monthly Budget
        </p>

        {edit ? (
          <form onSubmit={editFinish} className="mt-2 space-y-2">
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              disabled={loading}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-sm text-slate-100 outline-none focus:border-emerald-500"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-3 py-1 text-xs font-medium text-white cursor-pointer"
              >
                {loading ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setEdit(false)}
                disabled={loading}
                className="rounded-lg border border-slate-700 hover:bg-slate-800 px-3 py-1 text-xs text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
          </form>
        ) : (
          <div className="flex items-end justify-between mt-1">
            <div>
              <p className="text-2xl font-bold text-slate-100">
                ₹{monthlyBudget}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Limit</p>
            </div>
            <button
              type="button"
              onClick={startEdit}
              className="rounded-lg border border-slate-700 hover:border-emerald-500 hover:text-emerald-400 px-2.5 py-1 text-xs text-slate-300 cursor-pointer"
            >
              Edit
            </button>
          </div>
        )}
      </div>

      {/* Remaining */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-xs uppercase tracking-wider text-slate-400">
          Remaining
        </p>
        <p
          className={`text-2xl font-bold mt-1 ${
            isOverBudget ? "text-red-400" : "text-emerald-400"
          }`}
        >
          {isOverBudget ? "-" : ""}₹{Math.abs(remaining)}
        </p>
        <p className="text-xs text-slate-400 mt-0.5">
          {isOverBudget ? "Over budget" : "Available"}
        </p>
      </div>
    </div>
  );
}