import { useState } from "react";
export default function RegisterPage()
{
    const [name , setName]=useState('');
    const [email,setEmail]=useState('');
    const [password,setPassword]=useState('');
    const [monthlyBudget,setMonthlyBudget]=useState('');
     const [error,setError]=useState('');
    const [loading,setLoading]=useState(false);
    const handleSubmit=async(e)=>{
        e.preventDefault();
        setError('');
        setLoading(true);
        try{
            const payload={name,email,password};
            if(setMonthlyBudget.trim()!='')
            {
                payload.monthlyBudget=Number(monthlyBudget); //makes sure that monthly budget is a number
            }
            const res=await axios.post('',payload);//send the payload to the register page        
            localStorage.set('token',res.data.token);
            console.log('Registered user:', res.data.user);
            alert(`Account created! Welcome, ${res.data.user.name}.`);                
        }
        catch(err)
        {
            setError(err.response?.data?.message||'registration failed');
        }
        finally {
      setLoading(false);
    }
    }
    return(
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h1 className="text-xl font-semibold">Create Account</h1>

        {error && (
          <p className="text-sm text-red-400 bg-red-950/50 border border-red-900 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="space-y-1">
          <label className="text-sm text-slate-400">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-400">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-400">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-400">
            Monthly Budget (optional, ₹)
          </label>
          <input
            type="number"
            min="0"
            step="any"
            placeholder="e.g. 5000"
            value={monthlyBudget}
            onChange={(e) => setMonthlyBudget(e.target.value)}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2 text-sm font-medium cursor-pointer"
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>
    </div>
    )
    
}