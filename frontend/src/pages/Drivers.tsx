import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    Users,
    Plus,
    Search,
    Filter,
    MoreVertical,
    ChevronDown,
    Trash2,
    X,
    Calendar,
    ShieldCheck
} from "lucide-react";
import { cn, formatDate } from "../lib/utils";

interface Driver {
    id: number;
    name: string;
    license_category: string;
    license_expiry: string;
    status: string;
    safety_score: number;
}

export default function Drivers() {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        license_category: "truck",
        license_expiry: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        try {
            setLoading(true);
            const response = await api.get("/drivers/");
            setDrivers(response.data);
        } catch (error) {
            console.error("Failed to fetch drivers", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/drivers/", formData);
            setShowAddModal(false);
            setFormData({ name: "", license_category: "truck", license_expiry: new Date().toISOString().split('T')[0] });
            fetchDrivers();
        } catch (error) {
            alert("Error adding driver.");
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm("Remove this driver from the fleet?")) {
            try {
                await api.delete(`/drivers/${id}`);
                fetchDrivers();
            } catch (error) {
                console.error("Delete failed");
            }
        }
    };

    return (
        <div className="space-y-6 animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <Users size={400} />
            </div>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Drivers</h2>
                    <p className="text-muted-foreground mt-1">Manage personnel, licenses, and safety records.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                    <Plus size={20} />
                    <span>Register Driver</span>
                </button>
            </div>

            {/* Main Table Card */}
            <div className="glass rounded-3xl overflow-hidden border">
                <div className="p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search by name..."
                            className="w-full bg-muted/30 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all text-foreground"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-xl text-sm font-semibold hover:bg-muted transition-colors">
                            <Filter size={16} />
                            Filter
                            <ChevronDown size={14} />
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-muted/30">
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Driver</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">License</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Safety Score</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-foreground text-sm font-medium">
                            {loading ? (
                                [1, 2, 3].map((i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-6"><div className="h-4 bg-muted rounded w-32"></div></td>
                                        <td className="px-6 py-6"><div className="h-4 bg-muted rounded w-20"></div></td>
                                        <td className="px-6 py-6"><div className="h-4 bg-muted rounded w-24"></div></td>
                                        <td className="px-6 py-6"><div className="h-4 bg-muted rounded w-16"></div></td>
                                        <td className="px-6 py-6"><div className="h-4 bg-muted rounded w-8 ml-auto"></div></td>
                                    </tr>
                                ))
                            ) : drivers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Users size={48} className="text-muted-foreground/30" />
                                            <p className="text-muted-foreground font-medium">No drivers registered yet.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                drivers.map((d) => (
                                    <tr key={d.id} className="hover:bg-muted/20 transition-colors group">
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-600">
                                                    <Users size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-base">{d.name}</p>
                                                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-tight">ID: #{d.id.toString().padStart(4, '0')}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <span className={cn(
                                                "px-3 py-1 rounded-full text-xs font-bold",
                                                d.status === "available" ? "bg-green-500/10 text-green-500" :
                                                    d.status === "on_trip" ? "bg-blue-500/10 text-blue-500" :
                                                        "bg-red-500/10 text-red-500"
                                            )}>
                                                {d.status.replace("_", " ")}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} className="text-muted-foreground" />
                                                <span>{d.license_category.toUpperCase()} • {formatDate(d.license_expiry)}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                                                    <div
                                                        className={cn(
                                                            "h-full rounded-full transition-all duration-1000",
                                                            d.safety_score > 80 ? "bg-green-500" : d.safety_score > 50 ? "bg-yellow-500" : "bg-red-500"
                                                        )}
                                                        style={{ width: `${d.safety_score}%` }}
                                                    ></div>
                                                </div>
                                                <span className="font-bold">{d.safety_score}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleDelete(d.id)}
                                                    className="p-2 hover:bg-destructive/10 rounded-lg transition-colors text-muted-foreground hover:text-destructive"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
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

            {/* Add Modal Overlay */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-0">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                    <div className="glass w-full max-w-xl p-10 rounded-[40px] relative z-20 animate-slide-in shadow-2xl">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-bold text-foreground">Register Driver</h3>
                                <p className="text-muted-foreground text-sm uppercase tracking-widest font-semibold mt-1">Personnel Management</p>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-muted rounded-full transition-colors">
                                <X size={24} className="text-muted-foreground" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Full Name</label>
                                <input
                                    required
                                    className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                    placeholder="John Doe"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">License Category</label>
                                    <select
                                        className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                        value={formData.license_category}
                                        onChange={e => setFormData({ ...formData, license_category: e.target.value })}
                                    >
                                        <option value="truck">Truck (Commercial)</option>
                                        <option value="van">Van</option>
                                        <option value="bike">Motorcycle</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Expiry Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                        value={formData.license_expiry}
                                        onChange={e => setFormData({ ...formData, license_expiry: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex gap-4">
                                <ShieldCheck size={24} className="text-primary shrink-0" />
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Registering a new driver will automatically initiate the safety background check process.
                                    Initial safety score is set to 100%.
                                </p>
                            </div>

                            <button
                                type="submit"
                                className="w-full mt-4 bg-primary text-white py-4 rounded-3xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all"
                            >
                                Register to Fleet
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
