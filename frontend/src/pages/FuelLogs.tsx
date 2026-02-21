import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    Droplet,
    Plus,
    Search,
    Truck,
    X,
    Wallet,
    TrendingUp,
    BarChart3,
} from "lucide-react";
import { formatDate } from "../lib/utils";



interface FuelLog {
    id: number;
    vehicle_id: number;
    liters: number;
    cost: number;
    date: string;
}

interface Vehicle {
    id: number;
    name: string;
}

interface OperationalCost {
    vehicle_id: number;
    vehicle_name: string;
    fuel_cost: number;
    maintenance_cost: number;
    total_cost: number;
}

export default function FuelLogs() {
    const [logs, setLogs] = useState<FuelLog[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedVehicleCost, setSelectedVehicleCost] = useState<OperationalCost | null>(null);

    const [formData, setFormData] = useState({
        vehicle_id: 0,
        liters: 0,
        cost: 0
    });

    useEffect(() => {
        fetchLogs();
        fetchVehicles();
    }, []);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const res = await api.get("/fuel/");
            setLogs(res.data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const fetchVehicles = async () => {
        try {
            const res = await api.get("/vehicles/");
            setVehicles(res.data);
        } catch (e) { console.error(e); }
    };

    const fetchVehicleCosts = async (id: number) => {
        try {
            const res = await api.get(`/fuel/costs/${id}`);
            setSelectedVehicleCost(res.data);
        } catch (e) { console.error(e); }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/fuel/", formData);
            setShowAddModal(false);
            setFormData({ vehicle_id: 0, liters: 0, cost: 0 });
            fetchLogs();
        } catch (err: any) {
            alert(err.response?.data?.detail || "Could not log fuel.");
        }
    };

    const totalFuelCost = logs.reduce((acc, log) => acc + log.cost, 0);
    const totalLiters = logs.reduce((acc, log) => acc + log.liters, 0);

    return (
        <div className="space-y-6 animate-fade-in relative">

            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <Droplet size={400} />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Fuel Consumption</h2>
                    <p className="text-muted-foreground mt-1 font-medium italic">Monitor efficiency and operational spend.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                    <Plus size={20} />
                    <span>Record Fuel</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass p-6 rounded-3xl border border-blue-500/20 bg-blue-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-600/20">
                            <Droplet size={20} />
                        </div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-blue-600">Total Liters</h4>
                    </div>
                    <p className="text-4xl font-black text-foreground">{totalLiters.toLocaleString()} L</p>
                </div>
                <div className="glass p-6 rounded-3xl border">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-green-500 rounded-2xl text-white">
                            <Wallet size={20} />
                        </div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-muted-foreground">Total Spend</h4>
                    </div>
                    <p className="text-4xl font-black text-foreground">₹{totalFuelCost.toLocaleString()}</p>
                </div>
                <div className="glass p-6 rounded-3xl border">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-purple-500 rounded-2xl text-white">
                            <TrendingUp size={20} />
                        </div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-muted-foreground">Avg. Liters/Refuel</h4>
                    </div>
                    <p className="text-4xl font-black text-foreground">
                        {logs.length > 0 ? (totalLiters / logs.length).toFixed(1) : 0} L
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Logs Table */}
                <div className="lg:col-span-2 glass rounded-[40px] overflow-hidden border">
                    <div className="p-6 border-b flex items-center justify-between bg-muted/5">
                        <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
                            <BarChart3 size={18} className="text-primary" /> Recent Refuels
                        </h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="bg-muted/30 border-none rounded-xl py-2 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary/20 transition-all text-foreground"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto px-4 pb-4">
                        <table className="w-full text-left border-separate border-spacing-y-3">
                            <thead>
                                <tr className="text-muted-foreground text-[10px] uppercase font-black tracking-widest">
                                    <th className="px-6 py-2">Vehicle</th>
                                    <th className="px-6 py-2">Liters</th>
                                    <th className="px-6 py-2">Cost</th>
                                    <th className="px-6 py-2">Date</th>
                                </tr>
                            </thead>
                            <tbody className="text-foreground">
                                {loading ? (
                                    [1, 2, 3].map(i => <tr key={i} className="animate-pulse bg-muted/20 h-16 rounded-2xl"></tr>)
                                ) : logs.length === 0 ? (
                                    <tr><td colSpan={4} className="py-20 text-center text-muted-foreground font-bold">No fuel logs recorded.</td></tr>
                                ) : (
                                    logs.map(log => (
                                        <tr
                                            key={log.id}
                                            onClick={() => fetchVehicleCosts(log.vehicle_id)}
                                            className="glass rounded-2xl group transition-all hover:bg-primary/5 cursor-pointer"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <Truck size={16} className="text-muted-foreground" />
                                                    <span className="font-black text-sm italic">Vehicle #{log.vehicle_id}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-sm">{log.liters} L</td>
                                            <td className="px-6 py-4 font-black text-sm text-green-600">₹{log.cost.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-[10px] font-black uppercase text-muted-foreground">
                                                {formatDate(log.date)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Operational Cost Analysis */}
                <div className="glass rounded-[40px] border p-8 flex flex-col items-center text-center justify-center">
                    {!selectedVehicleCost ? (
                        <div className="flex flex-col items-center gap-4 opacity-40">
                            <div className="p-6 bg-muted rounded-full">
                                <BarChart3 size={48} />
                            </div>
                            <p className="font-black uppercase tracking-widest text-xs">Select a log to view<br />operational cost analysis</p>
                        </div>
                    ) : (
                        <div className="w-full space-y-8 animate-slide-in">
                            <div>
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2">Cost Analysis</h4>
                                <h3 className="text-3xl font-black italic uppercase tracking-tighter truncate">{selectedVehicleCost.vehicle_name}</h3>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
                                        <Droplet size={14} className="text-blue-500" /> Fuel
                                    </div>
                                    <span className="font-black">₹{selectedVehicleCost.fuel_cost.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
                                        <BarChart3 size={14} className="text-orange-500" /> Service
                                    </div>
                                    <span className="font-black">₹{selectedVehicleCost.maintenance_cost.toLocaleString()}</span>
                                </div>
                                <div className="pt-4 border-t-2 border-dashed flex items-center justify-between">
                                    <div className="text-xs font-black uppercase tracking-widest text-foreground">Total Operational Cost</div>
                                    <span className="text-2xl font-black text-primary">₹{selectedVehicleCost.total_cost.toLocaleString()}</span>
                                </div>
                            </div>

                            <button className="w-full py-4 bg-primary/10 text-primary rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-primary hover:text-white transition-all">
                                Full Vehicle Report
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Log Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowAddModal(false)}></div>
                    <div className="glass w-full max-w-xl p-10 rounded-[40px] relative z-20 animate-slide-in shadow-2xl border-white/20">
                        <div className="flex items-center justify-between mb-10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-xl shadow-blue-600/30">
                                    <Droplet size={28} />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black text-foreground uppercase tracking-tight italic">Refuel Entry</h3>
                                    <p className="text-muted-foreground text-xs uppercase tracking-[0.2em] font-black mt-1">Financial Log</p>
                                </div>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-3 hover:bg-muted rounded-full transition-all">
                                <X size={24} className="text-muted-foreground" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                    <Truck size={12} /> Target Vehicle
                                </label>
                                <select
                                    required
                                    className="w-full bg-muted/40 border-2 border-transparent focus:border-blue-500/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-blue-500/5 transition-all text-foreground font-black uppercase text-xs"
                                    value={formData.vehicle_id}
                                    onChange={e => setFormData({ ...formData, vehicle_id: Number(e.target.value) })}
                                >
                                    <option value={0}>Choose a vehicle...</option>
                                    {vehicles.map(v => (
                                        <option key={v.id} value={v.id}>{v.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                        <Droplet size={12} /> Liters Filled
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        className="w-full bg-muted/40 border-2 border-transparent focus:border-blue-500/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-blue-500/5 transition-all text-foreground font-black text-xl text-center"
                                        placeholder="0.00"
                                        value={formData.liters || ""}
                                        onChange={e => setFormData({ ...formData, liters: Number(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                        <Wallet size={12} /> Total Cost (₹)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full bg-muted/40 border-2 border-transparent focus:border-blue-500/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-blue-500/5 transition-all text-foreground font-black text-xl text-center"
                                        placeholder="0"
                                        value={formData.cost || ""}
                                        onChange={e => setFormData({ ...formData, cost: Number(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full group mt-4 bg-blue-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest text-lg shadow-2xl shadow-blue-600/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-4"
                            >
                                <span>Log Transaction</span>
                                <Droplet size={24} className="group-hover:translate-y-1 transition-transform" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
