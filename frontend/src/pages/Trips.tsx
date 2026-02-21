import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    Plus,
    Navigation,
    Truck,
    Users,
    Weight,
    ArrowRight,
    MoreVertical,
    Filter,
    Search,
    X
} from "lucide-react";

import { cn, formatDate } from "../lib/utils";

interface Trip {
    id: number;
    vehicle_id: number;
    driver_id: number;
    cargo_weight: number;
    origin: string;
    destination: string;

    status: 'draft' | 'dispatched' | 'completed' | 'cancelled';
    created_at: string;
}

interface Vehicle {
    id: number;
    name: string;
    max_capacity: number;
    status: string;
}

interface Driver {
    id: number;
    name: string;
    status: string;
}

export default function Trips() {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);

    const [formData, setFormData] = useState({
        vehicle_id: 0,
        driver_id: 0,
        cargo_weight: 0,
        origin: "",
        destination: ""
    });

    useEffect(() => {
        fetchTrips();
        fetchResources();
    }, []);

    const fetchTrips = async () => {
        try {
            setLoading(true);
            const res = await api.get("/trips/");
            setTrips(res.data);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const fetchResources = async () => {
        try {
            const [vRes, dRes] = await Promise.all([
                api.get("/vehicles/"),
                api.get("/drivers/")
            ]);
            setVehicles(vRes.data);
            setDrivers(dRes.data);
        } catch (e) { console.error(e); }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/trips/", formData);
            setShowAddModal(false);
            setFormData({ vehicle_id: 0, driver_id: 0, cargo_weight: 0, origin: "", destination: "" });
            fetchTrips();
            fetchResources(); // Refresh availability
        } catch (err: any) {
            alert(err.response?.data?.detail || "Could not create trip.");
        }
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            await api.patch(`/trips/${id}/status?status=${status}`);
            fetchTrips();
            fetchResources();
        } catch (e) { console.error(e); }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'draft': return "bg-gray-500/10 text-gray-500";
            case 'dispatched': return "bg-blue-500/10 text-blue-500";
            case 'completed': return "bg-green-500/10 text-green-500";
            case 'cancelled': return "bg-red-500/10 text-red-500";
            default: return "bg-muted text-muted-foreground";
        }
    };

    return (
        <div className="space-y-6 animate-fade-in relative">

            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <Navigation size={400} />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Logistics Dispatch</h2>
                    <p className="text-muted-foreground mt-1 font-medium italic">Assign vehicles and drivers to new routes.</p>
                </div>
                <button
                    onClick={() => { fetchResources(); setShowAddModal(true) }}
                    className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                    <Plus size={20} />
                    <span>New Dispatch</span>
                </button>
            </div>

            <div className="glass rounded-[40px] overflow-hidden border">
                <div className="p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4 bg-muted/5">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Filter by origin or destination..."
                            className="w-full bg-muted/30 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all text-foreground font-medium"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-xl text-sm font-semibold hover:bg-muted transition-colors">
                            <Filter size={16} />
                            Filter
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto px-4 pb-4">
                    <table className="w-full text-left border-separate border-spacing-y-3">
                        <thead>
                            <tr className="text-muted-foreground">
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest">Route</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest text-center">Load</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest">Status</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest">Created</th>
                                <th className="px-6 py-2 text-xs font-black uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-foreground">
                            {loading ? (
                                [1, 2, 3].map(i => <tr key={i} className="animate-pulse bg-muted/20 h-16 rounded-2xl"></tr>)
                            ) : trips.length === 0 ? (
                                <tr><td colSpan={5} className="py-20 text-center text-muted-foreground font-bold">No active trips dispatched.</td></tr>
                            ) : (
                                trips.map(trip => (
                                    <tr key={trip.id} className="glass rounded-2xl group transition-all hover:bg-muted/10">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                                                    <Navigation size={20} />
                                                </div>
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2 font-black text-sm uppercase italic">
                                                        <span>{trip.origin}</span>
                                                        <ArrowRight size={14} className="text-primary" />
                                                        <span>{trip.destination}</span>
                                                    </div>
                                                    <p className="text-[10px] text-muted-foreground font-black mt-1 uppercase tracking-tighter opacity-70">
                                                        TRIP-ID: #{trip.id.toString().padStart(5, '0')}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-500/10 text-orange-600 font-black text-xs uppercase shadow-sm">
                                                <Weight size={12} />
                                                {trip.cargo_weight}T
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={cn(
                                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border border-current opacity-80",
                                                getStatusStyle(trip.status)
                                            )}>
                                                {trip.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-muted-foreground">
                                            {formatDate(trip.created_at)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {trip.status === 'draft' && (
                                                    <button
                                                        onClick={() => updateStatus(trip.id, 'dispatched')}
                                                        className="bg-primary/20 text-primary hover:bg-primary hover:text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md"
                                                    >
                                                        Dispatch
                                                    </button>
                                                )}
                                                {trip.status === 'dispatched' && (
                                                    <button
                                                        onClick={() => updateStatus(trip.id, 'completed')}
                                                        className="bg-green-500/20 text-green-600 hover:bg-green-500 hover:text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md"
                                                    >
                                                        Complete
                                                    </button>
                                                )}
                                                <button className="p-2 hover:bg-muted rounded-xl transition-colors">
                                                    <MoreVertical size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Dispatch Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowAddModal(false)}></div>
                    <div className="glass w-full max-w-2xl p-10 rounded-[40px] relative z-20 animate-slide-in shadow-2xl border-white/20">
                        <div className="flex items-center justify-between mb-10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-primary rounded-2xl text-white shadow-xl shadow-primary/30">
                                    <Navigation size={28} />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-black text-foreground uppercase tracking-tight italic">Dispatch Order</h3>
                                    <p className="text-muted-foreground text-xs uppercase tracking-[0.2em] font-black mt-1">Route & Asset Assignment</p>
                                </div>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-3 hover:bg-muted rounded-full transition-all">
                                <X size={24} className="text-muted-foreground" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="grid grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                    <Truck size={12} /> Select Vehicle
                                </label>
                                <select
                                    required
                                    className="w-full bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-primary/5 transition-all text-foreground font-black uppercase text-xs"
                                    value={formData.vehicle_id}
                                    onChange={e => setFormData({ ...formData, vehicle_id: Number(e.target.value) })}
                                >
                                    <option value={0}>Choose an available truck...</option>
                                    {vehicles.filter(v => v.status === 'available').map(v => (
                                        <option key={v.id} value={v.id}>{v.name} (Cap: {v.max_capacity}T)</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                    <Users size={12} /> Assign Driver
                                </label>
                                <select
                                    required
                                    className="w-full bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-primary/5 transition-all text-foreground font-black uppercase text-xs"
                                    value={formData.driver_id}
                                    onChange={e => setFormData({ ...formData, driver_id: Number(e.target.value) })}
                                >
                                    <option value={0}>Choose an available driver...</option>
                                    {drivers.filter(d => d.status === 'available').map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-span-2 grid grid-cols-3 gap-6 p-6 bg-primary/5 rounded-3xl border border-primary/10">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2">
                                        Origin
                                    </label>
                                    <input
                                        required
                                        className="w-full bg-white/50 dark:bg-black/20 border-none rounded-xl py-3 px-4 text-xs font-black uppercase text-foreground"
                                        placeholder="E.G. WH-ALPHA"
                                        value={formData.origin}
                                        onChange={e => setFormData({ ...formData, origin: e.target.value })}
                                    />
                                </div>
                                <div className="flex items-center justify-center pt-8">
                                    <ArrowRight size={20} className="text-primary opacity-40" />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2">
                                        Destination
                                    </label>
                                    <input
                                        required
                                        className="w-full bg-white/50 dark:bg-black/20 border-none rounded-xl py-3 px-4 text-xs font-black uppercase text-foreground"
                                        placeholder="E.G. SITE-KAPPA"
                                        value={formData.destination}
                                        onChange={e => setFormData({ ...formData, destination: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="col-span-2 space-y-3">
                                <label className="text-[10px] font-black uppercase text-muted-foreground ml-1 tracking-widest flex items-center gap-2">
                                    <Weight size={12} /> Total Cargo Weight (Tons)
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    required
                                    className="w-full bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-2xl py-4 px-6 focus:ring-8 focus:ring-primary/5 transition-all text-foreground font-black text-xl text-center"
                                    placeholder="0.0"
                                    value={formData.cargo_weight || ""}
                                    onChange={e => setFormData({ ...formData, cargo_weight: Number(e.target.value) })}
                                />
                            </div>

                            <button
                                type="submit"
                                className="col-span-2 group mt-4 bg-primary text-white py-5 rounded-3xl font-black uppercase tracking-widest text-lg shadow-2xl shadow-primary/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-4"
                            >
                                <span>Initialize Route</span>
                                <Navigation size={24} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
