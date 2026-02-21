import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    Truck,
    Users,
    MapPin,
    TrendingUp,
    AlertCircle,
    Activity,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react";
import { cn } from "../lib/utils";

interface DashboardStats {
    vehicles: number;
    drivers: number;
    trips: number;
    maintenance: number;
}

export default function Dashboard() {
    const [data, setData] = useState<DashboardStats>({
        vehicles: 0,
        drivers: 0,
        trips: 0,
        maintenance: 0
    });

    useEffect(() => {
        api.get("/stats").then(res => setData(res.data)).catch(console.error);
    }, []);

    const statsList = [
        { label: "Total Vehicles", value: data.vehicles, change: "+2", type: "up", icon: Truck, color: "bg-blue-500" },
        { label: "Active Drivers", value: data.drivers, change: "+1", type: "up", icon: Users, color: "bg-purple-500" },
        { label: "Total Trips", value: data.trips, change: "+12", type: "up", icon: MapPin, color: "bg-green-500" },
        { label: "Maintenance", value: data.maintenance, change: "-1", type: "down", icon: AlertCircle, color: "bg-orange-500" },
    ];

    return (
        <div className="space-y-8 animate-fade-in relative">

            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <Activity size={400} />
            </div>

            <div>
                <h2 className="text-3xl font-bold tracking-tight text-foreground">Overview</h2>
                <p className="text-muted-foreground mt-1">Live status of your fleet operations.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {statsList.map((stat) => (
                    <div key={stat.label} className="glass p-6 rounded-3xl group hover:shadow-2xl hover:shadow-primary/5 transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn("p-3 rounded-2xl text-white shadow-lg", stat.color)}>
                                <stat.icon size={24} />
                            </div>
                            <div className={cn(
                                "flex items-center gap-1 text-sm font-bold px-2 py-1 rounded-full",
                                stat.type === "up" ? "text-green-500 bg-green-500/10" : "text-red-500 bg-red-500/10"
                            )}>
                                {stat.type === "up" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                {stat.change}
                            </div>
                        </div>
                        <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                        <h3 className="text-3xl font-bold mt-1 text-foreground">{stat.value}</h3>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <div className="glass p-8 rounded-3xl min-h-[400px] flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-foreground">Live Activity</h3>
                            <div className="flex bg-muted/50 p-1 rounded-xl">
                                <button className="px-3 py-1 text-xs font-semibold bg-white rounded-lg shadow-sm">All</button>
                                <button className="px-3 py-1 text-xs font-semibold text-muted-foreground">Trips</button>
                            </div>
                        </div>
                        <div className="space-y-6">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex gap-4 group">
                                    <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                                        <Activity size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-foreground underline decoration-transparent group-hover:decoration-primary transition-all">
                                            {i === 1 ? "Vehicle Truck-#412 started Trip #1024" : i === 2 ? "Maintenance completed for Van-#08" : "New Driver Registration: John Doe"}
                                        </h4>
                                        <p className="text-xs text-muted-foreground mt-1">{i * 5} minutes ago • System generated log</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <button className="w-full mt-6 py-3 rounded-2xl border-2 border-primary/20 text-primary font-bold hover:bg-primary hover:text-white transition-all">
                        View All Activity
                    </button>
                </div>

                <div className="glass p-8 rounded-3xl bg-primary relative overflow-hidden group">
                    <div className="relative z-10 text-white flex flex-col h-full justify-between">
                        <div>
                            <TrendingUp size={48} className="mb-6 opacity-80 group-hover:scale-110 transition-transform" />
                            <h3 className="text-2xl font-bold mb-2">Fleet Optimization</h3>
                            <p className="text-primary-foreground/80 leading-relaxed max-w-xs">
                                Your average fuel efficiency is up by 12% this month. Keep it up!
                            </p>
                        </div>
                        <div className="mt-8">
                            <div className="flex justify-between items-end mb-2">
                                <p className="text-sm font-medium opacity-80">Monthly Target</p>
                                <p className="text-2xl font-bold">84%</p>
                            </div>
                            <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden">
                                <div className="h-full bg-white w-[84%] rounded-full"></div>
                            </div>
                        </div>
                    </div>
                    <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-all duration-500"></div>
                    <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-black/10 rounded-full blur-3xl group-hover:bg-black/20 transition-all duration-500"></div>
                </div>
            </div>
        </div>
    );
}
