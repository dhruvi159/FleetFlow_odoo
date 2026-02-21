import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { Search, Bell, User } from "lucide-react";

export default function DashboardLayout() {
    return (
        <div className="min-h-screen bg-background flex">
            <Sidebar />
            <div className="flex-1 ml-64 flex flex-col min-w-0">
                <header className="h-20 glass sticky top-0 z-40 px-8 flex items-center justify-between border-b mx-4 mt-4 rounded-2xl">
                    <div className="relative w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search anything..."
                            className="w-full bg-muted/50 border-none rounded-xl py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 hover:bg-muted rounded-full transition-colors relative">
                            <Bell className="w-5 h-5 text-muted-foreground" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border-2 border-background"></span>
                        </button>
                        <div className="h-8 w-px bg-muted mx-2"></div>
                        <div className="flex items-center gap-3 pl-2">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-foreground leading-none">Admin User</p>
                                <p className="text-xs text-muted-foreground mt-1 text-primary">Fleet Manager</p>
                            </div>
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20">
                                <User className="text-primary w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-8 pt-6 animate-fade-in overflow-x-hidden">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
