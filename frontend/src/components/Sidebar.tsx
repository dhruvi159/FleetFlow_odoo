import { NavLink } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import {
    LayoutDashboard,
    Truck,
    Users,
    MapPin,
    Wrench,
    Fuel,
    Shield,
    LogOut,

    ChevronRight,
    Package,
    BarChart3
} from "lucide-react";

import { cn } from "../lib/utils";

const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/", roles: ["admin", "manager", "staff", "driver"] },
    { icon: Truck, label: "Vehicles", path: "/vehicles", roles: ["admin", "manager", "staff"] },
    { icon: Users, label: "Drivers", path: "/drivers", roles: ["admin", "manager"] },
    { icon: MapPin, label: "Trips", path: "/trips", roles: ["admin", "manager", "staff", "driver"] },
    { icon: Wrench, label: "Maintenance", path: "/maintenance", roles: ["admin", "manager"] },
    { icon: Fuel, label: "Fuel Logs", path: "/fuel", roles: ["admin", "manager", "staff"] },
    { icon: Shield, label: "Safety & Compliance", path: "/safety", roles: ["admin", "manager"] },
    { icon: BarChart3, label: "Analytics & Reports", path: "/analytics", roles: ["admin"] },
];



export default function Sidebar() {
    const token = localStorage.getItem("token");
    let userRole = "guest";

    if (token) {
        try {
            const decoded: any = jwtDecode(token);
            userRole = decoded.role;
        } catch (e) {
            console.error("Token decode failed");
        }
    }

    const filteredMenu = menuItems.filter(item => item.roles.includes(userRole));

    return (
        <div className="w-64 h-screen glass border-r flex flex-col fixed left-0 top-0 z-50">
            <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
                    <Package size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-foreground">FleetFlow</h1>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">User: {userRole}</p>
                </div>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {filteredMenu.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => cn(
                            "flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all group",
                            isActive
                                ? "bg-primary text-white shadow-lg shadow-primary/20"
                                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <item.icon size={20} className={cn("transition-transform group-hover:scale-110")} />
                            <span>{item.label}</span>
                        </div>
                        <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t mt-auto">
                <button
                    onClick={() => {
                        localStorage.removeItem("token");
                        window.location.href = "/auth";
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                >
                    <LogOut size={20} />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );
}
