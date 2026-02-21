import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    Wrench,
    Plus,
    Search,
    CheckCircle2,
    Clock,
    Truck,
    AlertCircle,
    X,
    Wallet,
    ClipboardList
} from "lucide-react";

import { cn } from "../lib/utils";


interface MaintenanceLog {
    id: number;
    vehicle_id: number;
    service_type: string;
    description: string;
    cost: number;
    status: 'in_progress' | 'completed';
    date: string;
    completed_at?: string;
}

interface Vehicle {
    id: number;
    name: string;
    status: string;
}

export default function Maintenance() {
    const [logs, setLogs] = useState<MaintenanceLog[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);

    const [formData, setFormData] = useState({
        vehicle_id: 0,
        service_type: "oil_change",
        description: "",
        cost: 0
    });

    useEffect(() => {
        fetchLogs();
        fetchVehicles();
    }, []);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const res = await api.get("/maintenance/");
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

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/maintenance/", formData);
            setShowAddModal(false);
            setFormData({ vehicle_id: 0, service_type: "oil_change", description: "", cost: 0 });
            fetchLogs();
            fetchVehicles();
        } catch (err: any) {
            alert(err.response?.data?.detail || "Could not log maintenance.");
        }
    };

    const completeLog = async (id: number) => {
        try {
            await api.patch(`/maintenance/${id}/complete`);
            fetchLogs();
            fetchVehicles();
        } catch (e) { console.error(e); }
    };

    return (
        <div className="space-y-6 animate-fade-in relative">

            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <Wrench size={400} />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground text-foreground">Maintenance & Service</h2>
                    <p className="text-muted-foreground mt-1 font-medium italic">Track fleet health and service history.</p>
                </div>
                <button
                    onClick={() => { fetchVehicles(); setShowAddModal(true) }}
                    className="bg-orange-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-orange-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                    <Plus size={20} />
                    <span>Log Service</span>
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass p-6 rounded-3xl border border-orange-500/20 bg-orange-500/5">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-orange-500 rounded-2xl text-white shadow-lg shadow-orange-500/20">
                            <Clock size={20} />
                        </div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-orange-600">Currently In Shop</h4>
                    </div>
                    <p className="text-4xl font-black text-foreground">{logs.filter(l => l.status === 'in_progress').length}</p>
                </div>
                <div className="glass p-6 rounded-3xl border">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-green-500 rounded-2xl text-white">
                            <CheckCircle2 size={20} />
                        </div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-muted-foreground">Completed This Month</h4>
                    </div>
                    <p className="text-4xl font-black text-foreground">{logs.filter(l => l.status === 'completed').length}</p>
                </div>
                <div className="glass p-6 rounded-3xl border">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500 rounded-2xl text-white">
                            <Wallet size={20} />
                        </div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-muted-foreground">Total Service Spend</h4>
                    </div>
                    <p className="text-4xl font-black text-foreground">₹{logs.reduce((acc, log) => acc + log.cost, 0).toLocaleString()}</p>

                </div>
            </div>

            <div className="glass rounded-[40px] overflow-hidden border">
                <div className="p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 bg-muted/5">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search logs..."
                            className="w-full bg-muted/30 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all text-foreground font-medium"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto px-4 pb-4">
                    <table className="w-full text-left border-separate border-spacing-y-3">
                        <thead>
                            <tr className="text-muted-foreground">
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest">Asset & Type</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest">Description</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest text-center">Cost</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest">Status</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="text-foreground">
                            {loading ? (
                                [1, 2, 3].map(i => <tr key={i} className="animate-pulse bg-muted/20 h-16 rounded-2xl"></tr>)
                            ) : logs.length === 0 ? (
                                <tr><td colSpan={5} className="py-20 text-center text-muted-foreground font-bold">No maintenance logs found.</td></tr>
                            ) : (
                                logs.map(log => (
                                    <tr key={log.id} className="glass rounded-2xl group transition-all hover:bg-muted/10">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className={cn(
                                                    "p-3 rounded-xl shrink-0",
                                                    log.status === 'in_progress' ? "bg-orange-500/10 text-orange-600" : "bg-green-500/10 text-green-600"
                                                )}>
                                                    <Wrench size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-black text-sm uppercase italic">Vehicle #{log.vehicle_id}</p>
                                                    <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-0.5">{log.service_type.replace("_", " ")}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-muted-foreground max-w-xs truncate">
                                            {log.description}
                                        </td>
                                        <td className="px-6 py-4 text-center font-black text-sm">
                                            ₹{log.cost.toLocaleString()}
                                        </td>

                                        <td className="px-6 py-4 text-xs font-bold">
                                            <div className="flex items-center gap-2">
                                                {log.status === 'in_progress' ? (
                                                    <span className="flex items-center gap-1.5 px-3 py-1 bg-orange-500/10 text-orange-600 rounded-full text-[10px] font-black uppercase tracking-tighter border border-orange-500/20">
                                                        <Clock size={10} /> In Shop
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-600 rounded-full text-[10px] font-black uppercase tracking-tighter border border-green-500/20">
                                                        <CheckCircle2 size={10} /> Released
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {log.status === 'in_progress' && (
                                                <button
                                                    onClick={() => completeLog(log.id)}
                                                    className="bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-green-600/20"
                                                >
                                                    Complete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Log Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowAddModal(false)}></div>
                    <div className="glass w-full max-w-2xl p-10 rounded-[40px] relative z-20 animate-slide-in shadow-2xl border-white/20">
                        <div className="flex items-center justify-between mb-10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-orange-600 rounded-2xl text-white shadow-xl shadow-orange-600/30">
                                    <Wrench size={28} />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black text-foreground uppercase tracking-tight italic">Service Log</h3>
                                    <p className="text-muted-foreground text-xs uppercase tracking-[0.2em] font-black mt-1">Maintenance Entry</p>
                                </div>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-3 hover:bg-muted rounded-full transition-all">
                                <X size={24} className="text-muted-foreground" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                        <Truck size={12} /> Target Vehicle
                                    </label>
                                    <select
                                        required
                                        className="w-full bg-muted/40 border-2 border-transparent focus:border-orange-500/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-orange-500/5 transition-all text-foreground font-black uppercase text-xs"
                                        value={formData.vehicle_id}
                                        onChange={e => setFormData({ ...formData, vehicle_id: Number(e.target.value) })}
                                    >
                                        <option value={0}>Choose a vehicle...</option>
                                        {vehicles.filter(v => v.status === 'available').map(v => (
                                            <option key={v.id} value={v.id}>{v.name} (Available)</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                        <ClipboardList size={12} /> Service Type
                                    </label>
                                    <select
                                        required
                                        className="w-full bg-muted/40 border-2 border-transparent focus:border-orange-500/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-orange-500/5 transition-all text-foreground font-black uppercase text-xs"
                                        value={formData.service_type}
                                        onChange={e => setFormData({ ...formData, service_type: e.target.value })}
                                    >
                                        <option value="oil_change">Oil Change</option>
                                        <option value="tire_replacement">Tire Replacement</option>
                                        <option value="engine_repair">Engine Repair</option>
                                        <option value="brake_service">Brake Service</option>
                                        <option value="general_maintenance">General Maintenance</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                    <AlertCircle size={12} /> Description
                                </label>
                                <textarea
                                    required
                                    rows={3}
                                    className="w-full bg-muted/40 border-2 border-transparent focus:border-orange-500/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-orange-500/5 transition-all text-foreground font-medium text-sm"
                                    placeholder="Describe the issue or service performed..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                    <Wallet size={12} /> Estimated Cost
                                </label>

                                <input
                                    type="number"
                                    required
                                    className="w-full bg-muted/40 border-2 border-transparent focus:border-orange-500/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-orange-500/5 transition-all text-foreground font-black text-xl text-center"
                                    placeholder="0.00"
                                    value={formData.cost || ""}
                                    onChange={e => setFormData({ ...formData, cost: Number(e.target.value) })}
                                />
                            </div>

                            <div className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10">
                                <p className="text-[10px] text-orange-600 font-black uppercase text-center tracking-widest">
                                    ⚠️ INITIALIZING LOG WILL AUTOMATICALLY SET VEHICLE STATUS TO "IN SHOP"
                                </p>
                            </div>

                            <button
                                type="submit"
                                className="w-full group mt-4 bg-orange-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest text-lg shadow-2xl shadow-orange-600/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-4"
                            >
                                <span>Begin Service</span>
                                <Wrench size={24} className="group-hover:rotate-45 transition-transform duration-500" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
