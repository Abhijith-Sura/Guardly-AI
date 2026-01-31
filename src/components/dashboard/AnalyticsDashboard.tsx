import { useMemo } from "react";
import { BarChart3, TrendingUp, PieChart, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePipeline } from "@/contexts/PipelineContext";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart as RechartsPie,
    Pie,
    Cell,
    BarChart,
    Bar,
    Legend,
} from "recharts";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444", "#3b82f6"];

export function AnalyticsDashboard() {
    const { complianceResults, transactions, auditReports } = usePipeline();

    const chartData = useMemo(() => {
        // Compliance status distribution
        const statusCounts = { compliant: 0, warning: 0, violation: 0, missing_docs: 0 };
        complianceResults.forEach((r) => {
            if (r.status in statusCounts) {
                statusCounts[r.status as keyof typeof statusCounts] += 1;
            }
        });

        const pieData = [
            { name: "Compliant", value: statusCounts.compliant, color: "#22c55e" },
            { name: "Warning", value: statusCounts.warning, color: "#f59e0b" },
            { name: "Violation", value: statusCounts.violation, color: "#ef4444" },
            { name: "Missing Docs", value: statusCounts.missing_docs, color: "#3b82f6" },
        ].filter((d) => d.value > 0);

        // Category breakdown
        const categoryMap = new Map<string, { compliant: number; violation: number; warning: number }>();
        transactions.forEach((tx) => {
            if (!categoryMap.has(tx.category)) {
                categoryMap.set(tx.category, { compliant: 0, violation: 0, warning: 0 });
            }
        });

        complianceResults.forEach((r) => {
            const tx = transactions.find((t) => t.id === r.transactionId);
            if (tx && categoryMap.has(tx.category)) {
                const data = categoryMap.get(tx.category)!;
                if (r.status === "compliant") data.compliant += 1;
                else if (r.status === "violation") data.violation += 1;
                else data.warning += 1;
            }
        });

        const barData = Array.from(categoryMap.entries()).map(([category, data]) => ({
            category: category.length > 12 ? category.slice(0, 12) + "..." : category,
            ...data,
        }));

        // Trend data (mock for demo - in real app, this would come from historical data)
        const trendData = Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            const baseCompliant = 80 + Math.random() * 10;
            return {
                date: date.toLocaleDateString("en-US", { weekday: "short" }),
                compliance: Math.round(baseCompliant),
                violations: Math.round(Math.random() * 15),
            };
        });

        return { pieData, barData, trendData };
    }, [complianceResults, transactions]);

    const stats = useMemo(() => {
        const total = complianceResults.length;
        const compliant = complianceResults.filter((r) => r.status === "compliant").length;
        const violations = complianceResults.filter((r) => r.status === "violation").length;
        const complianceRate = total > 0 ? Math.round((compliant / total) * 100) : 0;

        return { total, compliant, violations, complianceRate };
    }, [complianceResults]);

    if (transactions.length === 0) {
        return (
            <Card className="border-dashed">
                <CardContent className="py-8 text-center">
                    <BarChart3 className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">
                        Run an audit to see analytics
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-gradient-to-br from-green-500/10 to-transparent border-green-500/20">
                    <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Compliance Rate</p>
                                <p className="text-3xl font-bold text-green-600">{stats.complianceRate}%</p>
                            </div>
                            <TrendingUp className="h-8 w-8 text-green-500/50" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-blue-500/10 to-transparent border-blue-500/20">
                    <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Total Checks</p>
                                <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
                            </div>
                            <Activity className="h-8 w-8 text-blue-500/50" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20">
                    <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Compliant</p>
                                <p className="text-3xl font-bold text-emerald-600">{stats.compliant}</p>
                            </div>
                            <PieChart className="h-8 w-8 text-emerald-500/50" />
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-red-500/10 to-transparent border-red-500/20">
                    <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-muted-foreground">Violations</p>
                                <p className="text-3xl font-bold text-red-600">{stats.violations}</p>
                            </div>
                            <BarChart3 className="h-8 w-8 text-red-500/50" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Compliance Trend */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Compliance Trend</CardTitle>
                        <CardDescription>7-day compliance rate</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={200}>
                            <AreaChart data={chartData.trendData}>
                                <defs>
                                    <linearGradient id="colorCompliance" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                <XAxis dataKey="date" className="text-xs" />
                                <YAxis className="text-xs" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "hsl(var(--card))",
                                        border: "1px solid hsl(var(--border))",
                                        borderRadius: "8px",
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="compliance"
                                    stroke="#22c55e"
                                    fill="url(#colorCompliance)"
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Status Distribution Pie */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Status Distribution</CardTitle>
                        <CardDescription>Compliance check outcomes</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={200}>
                            <RechartsPie>
                                <Pie
                                    data={chartData.pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={2}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    labelLine={false}
                                >
                                    {chartData.pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </RechartsPie>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Category Breakdown */}
            {chartData.barData.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Category Breakdown</CardTitle>
                        <CardDescription>Compliance status by transaction category</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={chartData.barData}>
                                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                <XAxis dataKey="category" className="text-xs" />
                                <YAxis className="text-xs" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "hsl(var(--card))",
                                        border: "1px solid hsl(var(--border))",
                                        borderRadius: "8px",
                                    }}
                                />
                                <Legend />
                                <Bar dataKey="compliant" fill="#22c55e" name="Compliant" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="warning" fill="#f59e0b" name="Warning" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="violation" fill="#ef4444" name="Violation" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
