import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    ShieldAlert,
    ShieldCheck,
    Star,
    CheckCircle2,
    AlertTriangle,
    Clock,
    UserX,
    UserCheck,
    Search,
    ChevronRight,
    Activity,
    Award
} from "lucide-react";
import { cn, formatDate } from "../lib/utils";

interface Driver {
    id: number;
    name: string;
    license_expiry: string;
    status: 'available' | 'on_trip' | 'off_duty' | 'suspended';
    safety_score: number;
}

interface Performance {
    total_trips: number;
    completed_trips: number;
    completion_rate: number;
}

export default function DriverSafety() {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
    const [performance, setPerformance] = useState<Performance | null>(null);

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        try {
            setLoading(true);
            const res = await api.get("/drivers/");
            setDrivers(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const fetchPerformance = async (driver: Driver) => {
        setSelectedDriver(driver);
        try {
            const res = await api.get(`/drivers/${driver.id}/performance`);
            setPerformance(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            await api.patch(`/drivers/${id}/status?status=${status}`);
            fetchDrivers();
            if (selectedDriver?.id === id) {
                setSelectedDriver({ ...selectedDriver, status: status as any });
            }
        } catch (e) { console.error(e); }
    };

    const isExpired = (dateStr: string) => {
        return new Date(dateStr) < new Date();
    };

    return (
        <div className="space-y-6 animate-fade-in relative">

            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <ShieldCheck size={400} />
            </div>


            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Personnel Safety & Compliance</h2>
                    <p className="text-muted-foreground mt-1 font-medium italic">Monitor driver certifications and performance metrics.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Driver List Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="glass rounded-[32px] border overflow-hidden p-6">
                        <div className="relative mb-6">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search personnel..."
                                className="w-full bg-muted/40 border-none rounded-xl py-2 pl-10 pr-4 text-xs focus:ring-2 focus:ring-primary/20 transition-all text-foreground font-medium"
                            />
                        </div>

                        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                            {loading ? (
                                [1, 2, 3].map(i => <div key={i} className="h-20 bg-muted/20 animate-pulse rounded-2xl"></div>)
                            ) : drivers.map(d => (
                                <button
                                    key={d.id}
                                    onClick={() => fetchPerformance(d)}
                                    className={cn(
                                        "w-full p-4 rounded-2xl border transition-all flex items-center justify-between group",
                                        selectedDriver?.id === d.id
                                            ? "bg-primary text-white border-primary shadow-lg shadow-primary/20"
                                            : "bg-muted/5 border-transparent hover:bg-muted/10"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center shadow-inner",
                                            selectedDriver?.id === d.id ? "bg-white/20" : "bg-muted"
                                        )}>
                                            {d.status === 'suspended' ? <UserX size={20} /> : <UserCheck size={20} />}
                                        </div>
                                        <div className="text-left">
                                            <p className="font-black text-sm uppercase italic truncate w-32">{d.name}</p>
                                            <p className={cn(
                                                "text-[10px] font-black uppercase tracking-widest",
                                                selectedDriver?.id === d.id ? "text-white/70" : "text-muted-foreground"
                                            )}>
                                                ID: #{d.id.toString().padStart(4, '0')}
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight size={18} className={cn(
                                        "transition-transform",
                                        selectedDriver?.id === d.id ? "translate-x-1" : "opacity-0 group-hover:opacity-40"
                                    )} />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Performance Detail View */}
                <div className="lg:col-span-2">
                    {!selectedDriver ? (
                        <div className="h-full glass rounded-[40px] border flex flex-col items-center justify-center p-20 text-center space-y-6">
                            <div className="p-8 bg-muted rounded-full animate-bounce">
                                <ShieldCheck size={64} className="text-muted-foreground/40" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-foreground uppercase tracking-tight italic">Compliance Check Required</h3>
                                <p className="text-muted-foreground max-w-sm font-medium mt-2">
                                    Select a staff member from the sidebar to verify license compliance and performance metrics.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-slide-in">
                            {/* Profile Card */}
                            <div className="glass rounded-[40px] border p-8 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-[0.015] pointer-events-none">
                                    <Activity size={200} />
                                </div>


                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                                    <div className="flex items-center gap-6">
                                        <div className="w-24 h-24 rounded-[32px] bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/40">
                                            <UserCheck size={48} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-4xl font-black italic uppercase tracking-tighter text-foreground">{selectedDriver.name}</h3>
                                                <span className={cn(
                                                    "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                                                    selectedDriver.status === 'available' ? "bg-green-500/10 text-green-600 border-green-500/20" :
                                                        selectedDriver.status === 'on_trip' ? "bg-blue-500/10 text-blue-600 border-blue-500/20" :
                                                            selectedDriver.status === 'suspended' ? "bg-red-500/10 text-red-600 border-red-500/20" :
                                                                "bg-orange-500/10 text-orange-600 border-orange-500/20"
                                                )}>
                                                    {selectedDriver.status}
                                                </span>
                                            </div>
                                            <p className="text-muted-foreground font-black text-xs uppercase tracking-[0.2em] mt-2">Senior Fleet Operator</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => updateStatus(selectedDriver.id, 'available')}
                                            className="px-4 py-2 bg-muted/50 hover:bg-green-500 hover:text-white rounded-xl text-xs font-black uppercase transition-all shadow-sm"
                                        >On Duty</button>
                                        <button
                                            onClick={() => updateStatus(selectedDriver.id, 'off_duty')}
                                            className="px-4 py-2 bg-muted/50 hover:bg-orange-500 hover:text-white rounded-xl text-xs font-black uppercase transition-all shadow-sm"
                                        >Off Duty</button>
                                        <button
                                            onClick={() => updateStatus(selectedDriver.id, 'suspended')}
                                            className="px-4 py-2 bg-muted/50 hover:bg-red-500 hover:text-white rounded-xl text-xs font-black uppercase transition-all shadow-sm"
                                        >Suspend</button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 relative z-10">
                                    {/* Compliance Card */}
                                    <div className={cn(
                                        "p-6 rounded-3xl border flex flex-col justify-between",
                                        isExpired(selectedDriver.license_expiry) ? "bg-red-500/5 border-red-500/20" : "bg-green-500/5 border-green-500/20"
                                    )}>
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">License Compliance</h4>
                                            {isExpired(selectedDriver.license_expiry) ? <ShieldAlert className="text-red-600" size={20} /> : <ShieldCheck className="text-green-600" size={20} />}
                                        </div>
                                        <div>
                                            <p className={cn(
                                                "text-xl font-black uppercase",
                                                isExpired(selectedDriver.license_expiry) ? "text-red-600" : "text-green-600"
                                            )}>
                                                {isExpired(selectedDriver.license_expiry) ? "Expired" : "Valid Credentials"}
                                            </p>
                                            <p className="text-[10px] text-muted-foreground font-bold mt-1 uppercase italic">Expires: {formatDate(selectedDriver.license_expiry)}</p>
                                        </div>
                                    </div>

                                    {/* Safety Score Card */}
                                    <div className="p-6 rounded-3xl border bg-primary/5 border-primary/20 flex flex-col justify-between">
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Safety Rating</h4>
                                            <Award className="text-primary" size={20} />
                                        </div>
                                        <div>
                                            <div className="flex items-end gap-2">
                                                <p className="text-4xl font-black text-primary">{selectedDriver.safety_score}%</p>
                                                <p className="text-[10px] font-black uppercase text-primary/70 pb-1">Excellent</p>
                                            </div>
                                            <div className="w-full h-1.5 bg-primary/10 rounded-full mt-3 overflow-hidden">
                                                <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${selectedDriver.safety_score}%` }}></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Trip Rate */}
                                    <div className="p-6 rounded-3xl border bg-muted/5 border-muted-foreground/10 flex flex-col justify-between">
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Completion Rate</h4>
                                            <CheckCircle2 className="text-muted-foreground" size={20} />
                                        </div>
                                        <div>
                                            {performance ? (
                                                <>
                                                    <p className="text-4xl font-black text-foreground">{performance.completion_rate}%</p>
                                                    <p className="text-[10px] text-muted-foreground font-bold mt-1 uppercase italic">
                                                        {performance.completed_trips} OF {performance.total_trips} TRIPS FILLED
                                                    </p>
                                                </>
                                            ) : (
                                                <div className="animate-pulse space-y-2">
                                                    <div className="h-8 bg-muted rounded w-20"></div>
                                                    <div className="h-3 bg-muted rounded w-32"></div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Warnings / Blocks */}
                            {isExpired(selectedDriver.license_expiry) && (
                                <div className="p-6 bg-red-600 rounded-[32px] text-white flex items-center gap-6 shadow-2xl shadow-red-600/30">
                                    <div className="p-4 bg-white/20 rounded-2xl">
                                        <AlertTriangle size={32} />
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black uppercase italic tracking-tighter">Automatic Assignment Blocked</h4>
                                        <p className="opacity-80 text-sm font-medium">
                                            Due to an expired commercial driver license, this operator has been flagged by the system.
                                            Assignments to new trips are restricted until credentials are updated.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Additional Stats */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="glass p-8 rounded-[40px] border flex items-center gap-6">
                                    <div className="p-4 bg-orange-500/10 text-orange-600 rounded-3xl">
                                        <Star size={32} />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black">Elite</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Driver Tier</p>
                                    </div>
                                </div>
                                <div className="glass p-8 rounded-[40px] border flex items-center gap-6">
                                    <div className="p-4 bg-blue-500/10 text-blue-600 rounded-3xl">
                                        <Clock size={32} />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black">420h</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Drive Time</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
