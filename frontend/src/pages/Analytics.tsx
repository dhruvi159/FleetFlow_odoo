import { useEffect, useState } from "react";
import api from "../lib/api";
import {
    BarChart3,
    TrendingUp,
    FileSpreadsheet,
    FileText,
    Zap,
    Scale,
    ChevronRight,
    ArrowUpRight,
    Layers,
    Activity
} from "lucide-react";


interface AnalyticsSummary {
    total_vehicles: number;
    total_distance: number;
    total_liters: number;
    fuel_efficiency: number;
    total_revenue: number;
    total_maintenance: number;
    total_fuel_cost: number;
    total_profit: number;
    fleet_roi: number;
}

export default function Analytics() {
    const [data, setData] = useState<AnalyticsSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await api.get("/analytics/summary");
            setData(res.data);
        } catch (e: any) {
            console.error("Analytics fetch failed:", e);
            setError(e.response?.data?.detail || "Failed to load operational intelligence. Please verify database connection.");
        } finally {
            setLoading(false);
        }
    };


    const downloadExport = (type: string) => {
        const url = `${api.defaults.baseURL}/analytics/export/${type}`;
        window.open(url, '_blank');
    };

    if (loading || error || !data) {
        return (
            <div className="h-[80vh] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4 max-w-md text-center">
                    {loading ? (
                        <>
                            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                            <p className="font-black uppercase tracking-widest text-muted-foreground animate-pulse text-xs">Crunching Fleet Data...</p>
                        </>
                    ) : (
                        <>
                            <div className="p-4 bg-red-500/10 rounded-full text-red-500">
                                <Activity size={32} />
                            </div>
                            <p className="text-red-500 font-bold uppercase tracking-widest text-xs">Analytics Error</p>
                            <p className="text-muted-foreground text-sm font-medium">{error || "Data set is empty. Start logs to generate insights."}</p>
                            <button
                                onClick={fetchAnalytics}
                                className="mt-4 px-6 py-2 bg-primary text-white rounded-xl text-xs font-bold shadow-lg"
                            >
                                Retry Sync
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    }


    return (
        <div className="space-y-8 animate-fade-in relative">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-[0.015] pointer-events-none">
                <BarChart3 size={400} />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-foreground">Operational Intelligence</h2>
                    <p className="text-muted-foreground mt-1 font-medium italic">Data-driven performance and financial ROI analysis.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => downloadExport('payroll')}
                        className="bg-muted hover:bg-muted/80 text-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all"
                    >
                        <FileSpreadsheet size={20} />
                        <span>Export CSV</span>
                    </button>
                    <button
                        onClick={() => downloadExport('health')}
                        className="bg-primary text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                        <FileText size={20} />
                        <span>Audit PDF</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Fuel Efficiency */}
                <div className="glass p-8 rounded-[40px] border relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <Zap size={64} className="text-blue-500" />
                    </div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-2">Fuel Efficiency</h4>
                    <div className="flex items-baseline gap-2">
                        <p className="text-4xl font-black text-foreground">{data.fuel_efficiency}</p>
                        <span className="text-xs font-black uppercase text-muted-foreground">km / L</span>
                    </div>
                    <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-green-500 bg-green-500/10 w-fit px-2 py-1 rounded-full">
                        <ArrowUpRight size={12} /> +4.2% optimized
                    </div>
                </div>

                {/* Fleet ROI */}
                <div className="glass p-8 rounded-[40px] border relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <Scale size={64} className="text-primary" />
                    </div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-2">Enterprise ROI</h4>
                    <div className="flex items-baseline gap-2">
                        <p className="text-4xl font-black text-foreground">{data.fleet_roi}%</p>
                    </div>
                    <p className="text-[10px] font-black uppercase text-muted-foreground mt-2 tracking-tighter italic">Net Profit vs Acquisition</p>
                </div>

                {/* Total Profit */}
                <div className="glass p-8 rounded-[40px] border relative overflow-hidden group lg:col-span-2">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                        <TrendingUp size={64} className="text-green-500" />
                    </div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-green-600 mb-2">Operational Net Profit</h4>
                    <p className="text-4xl font-black text-foreground">₹{data.total_profit.toLocaleString()}</p>
                    <div className="mt-4 flex items-center gap-4">
                        <div className="text-[10px] font-bold">
                            <span className="text-muted-foreground uppercase opacity-60">Revenue:</span>
                            <span className="ml-2 text-foreground font-black">₹{data.total_revenue.toLocaleString()}</span>
                        </div>
                        <div className="text-[10px] font-bold">
                            <span className="text-muted-foreground uppercase opacity-60">OpEx:</span>
                            <span className="ml-2 text-red-500 font-black">₹{(data.total_maintenance + data.total_fuel_cost).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cost Distribution Chart Placeholder */}
                <div className="lg:col-span-2 glass rounded-[40px] border p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-black italic uppercase italic tracking-tighter">Budget Allocation</h3>
                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Maintenance vs Fuel vs Payroll</p>
                        </div>
                        <Layers size={20} className="text-muted-foreground opacity-40" />
                    </div>

                    <div className="h-64 flex items-end gap-6 px-4">
                        <div className="flex-1 flex flex-col items-center gap-3 group">
                            <div className="w-full bg-blue-500/20 rounded-full h-full relative overflow-hidden">
                                <div className="absolute bottom-0 w-full bg-blue-500 rounded-full transition-all duration-1000" style={{ height: '35%' }}></div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-blue-600 transition-colors">Fuel</span>
                        </div>
                        <div className="flex-1 flex flex-col items-center gap-3 group">
                            <div className="w-full bg-orange-500/20 rounded-full h-full relative overflow-hidden">
                                <div className="absolute bottom-0 w-full bg-orange-500 rounded-full transition-all duration-1000" style={{ height: '15%' }}></div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-orange-600 transition-colors">Service</span>
                        </div>
                        <div className="flex-1 flex flex-col items-center gap-3 group">
                            <div className="w-full bg-primary/20 rounded-full h-full relative overflow-hidden">
                                <div className="absolute bottom-0 w-full bg-primary rounded-full transition-all duration-1000" style={{ height: '50%' }}></div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">Payroll</span>
                        </div>
                    </div>
                </div>

                {/* Performance Feed */}
                <div className="glass rounded-[40px] border p-8">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-black italic uppercase italic tracking-tighter">Live Audit</h3>
                        <Activity size={20} className="text-muted-foreground opacity-40 animate-pulse" />
                    </div>
                    <div className="space-y-6">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="flex items-center justify-between group">
                                <div className="flex items-center gap-4">
                                    <div className="w-2 h-2 rounded-full bg-primary group-hover:scale-150 transition-transform"></div>
                                    <div>
                                        <p className="text-sm font-black italic uppercase">Trip Assignment #{1024 + i}</p>
                                        <p className="text-[10px] font-black text-muted-foreground uppercase opacity-60">Verification Passed</p>
                                    </div>
                                </div>
                                <ChevronRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-all translate-x-1" />
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-10 py-4 bg-muted/50 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all">
                        View Full Health Log
                    </button>
                </div>
            </div>
        </div>
    );
}
