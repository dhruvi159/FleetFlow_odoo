import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    Truck,
    Plus,
    Search,
    Filter,
    MoreVertical,
    ChevronDown,
    ExternalLink,
    Trash2,
    X
} from "lucide-react";
import { cn } from "../lib/utils";

interface Vehicle {
    id: number;
    name: string;
    license_plate: string;
    vehicle_type: string;
    status: string;
    odometer: number;
    max_capacity: number;
    acquisition_cost: number;
}

export default function Vehicles() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        license_plate: "",
        vehicle_type: "truck",
        max_capacity: 0,
        acquisition_cost: 0,
        odometer: 0
    });

    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const response = await api.get("/vehicles/");
            setVehicles(response.data);
        } catch (error) {
            console.error("Failed to fetch vehicles", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post("/vehicles/", formData);
            setShowAddModal(false);
            setFormData({ name: "", license_plate: "", vehicle_type: "truck", max_capacity: 0, acquisition_cost: 0, odometer: 0 });
            fetchVehicles();
        } catch (error) {
            alert("Error creating vehicle. Make sure plate number is unique.");
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm("Are you sure you want to delete this vehicle?")) {
            try {
                await api.delete(`/vehicles/${id}`);
                fetchVehicles();
            } catch (error) {
                console.error("Delete failed");
            }
        }
    };

    return (
        <div className="space-y-6 animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <Truck size={400} />
            </div>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Vehicles</h2>
                    <p className="text-muted-foreground mt-1">Manage and track your entire fleet inventory.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                    <Plus size={20} />
                    <span>Add Vehicle</span>
                </button>
            </div>

            {/* Main Table Card */}
            <div className="glass rounded-3xl overflow-hidden border">
                <div className="p-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search by name or plate..."
                            className="w-full bg-muted/30 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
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
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Vehicle</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Plate No.</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Odometer</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border text-foreground">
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
                            ) : vehicles.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Truck size={48} className="text-muted-foreground/30" />
                                            <p className="text-muted-foreground font-medium">No vehicles found. Add your first vehicle!</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                vehicles.map((v) => (
                                    <tr key={v.id} className="hover:bg-muted/20 transition-colors group">
                                        <td className="px-6 py-6 font-medium">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                                    <Truck size={20} />
                                                </div>
                                                <div>
                                                    <p className="font-bold">{v.name}</p>
                                                    <p className="text-xs text-muted-foreground capitalize">{v.vehicle_type}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <span className={cn(
                                                "px-3 py-1 rounded-full text-xs font-bold",
                                                v.status === "available" ? "bg-green-500/10 text-green-500" :
                                                    v.status === "on_trip" ? "bg-blue-500/10 text-blue-500" :
                                                        "bg-orange-500/10 text-orange-500"
                                            )}>
                                                {v.status.replace("_", " ")}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-sm">{v.license_plate}</td>
                                        <td className="px-6 py-6 text-sm">{v.odometer.toLocaleString()} km</td>
                                        <td className="px-6 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
                                                    <ExternalLink size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(v.id)}
                                                    className="p-2 hover:bg-destructive/10 rounded-lg transition-colors text-muted-foreground hover:text-destructive"
                                                >
                                                    <Trash2 size={16} />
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
                    <div className="glass w-full max-w-xl p-8 rounded-[40px] relative z-20 animate-slide-in shadow-2xl">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-bold text-foreground">Add New Vehicle</h3>
                                <p className="text-muted-foreground text-sm uppercase tracking-widest font-semibold mt-1">Fleet Expansion</p>
                            </div>
                            <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-muted rounded-full transition-colors">
                                <X size={24} className="text-muted-foreground" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate} className="grid grid-cols-2 gap-6">
                            <div className="col-span-2 space-y-2">
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Vehicle Name</label>
                                <input
                                    required
                                    className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                    placeholder="e.g. Mercedes Sprinter Blue"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">License Plate</label>
                                <input
                                    required
                                    className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                    placeholder="ABC-1234"
                                    value={formData.license_plate}
                                    onChange={e => setFormData({ ...formData, license_plate: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Type</label>
                                <select
                                    className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                    value={formData.vehicle_type}
                                    onChange={e => setFormData({ ...formData, vehicle_type: e.target.value })}
                                >
                                    <option value="truck">Truck</option>
                                    <option value="van">Van</option>
                                    <option value="car">Car</option>
                                    <option value="bike">Bike</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Capacity (Tons)</label>
                                <input
                                    type="number"
                                    className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                    value={formData.max_capacity}
                                    onChange={e => setFormData({ ...formData, max_capacity: Number(e.target.value) })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Odometer (km)</label>
                                <input
                                    type="number"
                                    className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground"
                                    value={formData.odometer}
                                    onChange={e => setFormData({ ...formData, odometer: Number(e.target.value) })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Acquisition Cost (₹)</label>
                                <input
                                    type="number"
                                    className="w-full bg-muted/50 border-none rounded-2xl py-3 px-4 focus:ring-4 focus:ring-primary/10 transition-all text-foreground font-bold"
                                    placeholder="0"
                                    value={formData.acquisition_cost}
                                    onChange={e => setFormData({ ...formData, acquisition_cost: Number(e.target.value) })}
                                />
                            </div>

                            <button


                                type="submit"
                                className="col-span-2 mt-4 bg-primary text-white py-4 rounded-3xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all"
                            >
                                Register Vehicle
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
