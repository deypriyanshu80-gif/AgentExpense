export default function ExpenseList({ loading, expenses, onDelete }) {
  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-sm text-slate-400">Loading expenses...</p>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <p className="text-sm text-slate-400">No expenses logged yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
      <h2 className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-3">
        Expense List
      </h2>

      <ul className="divide-y divide-slate-800">
        {expenses.map((exp) => (
          <li
            key={exp._id}
            className="flex items-center justify-between gap-4 py-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 min-w-0">
              <span className="text-sm font-medium text-slate-100 truncate">
                {exp.note}
              </span>
              <span className="inline-block w-fit rounded-full bg-slate-800 px-2 py-0.5 text-xs text-emerald-400">
                {exp.category}
              </span>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <span className="text-sm font-semibold text-slate-100">
                ₹{exp.amount}
              </span>
              <button
                type="button"
                onClick={() => onDelete(exp._id)}
                className="rounded-lg border border-slate-700 hover:border-red-500/60 hover:text-red-400 px-2.5 py-1 text-xs text-slate-400 transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}




// import e from "cors";
// import { useState } from "react";
// export default function ExpenseList({loading,expense,onDelete}){
//     if(loading)
//         return <p>Loading in expenses...</p>
//         if(expense.length===0)
//             return <p>No expenses in the list</p>
// return(
// <div>
    
// <div>
//                 <h1>Expense list:</h1>
//                 <ul>
//                    { expense.map((e)=>(
//                         <div>
//                     <li  key={e._id}>
//                     <span>
//                         {e.note}
//                     </span>
//                     <span>
//                         {e.category}
//                     </span>
//                     <span>
//                         {e.amount}
//                     </span>
//                     <button type="button" onClick={()=>onDelete(expense._id)}>Delete</button> 
//                     </li>
//                     </div>
//                     ))
//                 }</ul>
//                 </div>

//         <h1>
            
//         </h1>
        
//     </div>

// );
// }