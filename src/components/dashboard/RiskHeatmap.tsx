import { useMemo } from "react";
import { AlertTriangle, CheckCircle2, AlertCircle, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { usePipeline } from "@/contexts/PipelineContext";

interface RiskCell {
    category: string;
    riskLevel: "low" | "medium" | "high";
    count: number;
    percentage: number;
}

export function RiskHeatmap() {
    const { complianceResults, transactions } = usePipeline();

    const riskData = useMemo(() => {
        if (!complianceResults.length || !transactions.length) {
            return { cells: [], overallRisk: 0, totalTransactions: 0 };
        }

        // Group by category and calculate risk
        const categoryMap = new Map<string, { high: number; medium: number; low: number; total: number }>();

        transactions.forEach((tx) => {
            const existing = categoryMap.get(tx.category) || { high: 0, medium: 0, low: 0, total: 0 };
            existing.total += 1;

            // Find compliance results for this transaction
            const txResults = complianceResults.filter((r) => r.transactionId === tx.id);
            txResults.forEach((r) => {
                if (r.riskLevel === "high" || r.status === "violation") existing.high += 1;
                else if (r.riskLevel === "medium" || r.status === "warning") existing.medium += 1;
                else existing.low += 1;
            });

            categoryMap.set(tx.category, existing);
        });

        const cells: RiskCell[] = [];
        let totalHighRisk = 0;
        let totalItems = 0;

        categoryMap.forEach((data, category) => {
            const total = data.high + data.medium + data.low;
            if (total === 0) return;

            let riskLevel: "low" | "medium" | "high" = "low";
            if (data.high > data.medium && data.high > data.low) riskLevel = "high";
            else if (data.medium >= data.high && data.medium > data.low) riskLevel = "medium";

            cells.push({
                category,
                riskLevel,
                count: total,
                percentage: Math.round((data.high / total) * 100),
            });

            totalHighRisk += data.high;
            totalItems += total;
        });

        const overallRisk = totalItems > 0 ? Math.round((totalHighRisk / totalItems) * 100) : 0;

        return { cells, overallRisk, totalTransactions: transactions.length };
    }, [complianceResults, transactions]);

    const getRiskColor = (level: "low" | "medium" | "high") => {
        switch (level) {
            case "high":
                return "bg-red-500/20 border-red-500/40 text-red-700 dark:text-red-400";
            case "medium":
                return "bg-amber-500/20 border-amber-500/40 text-amber-700 dark:text-amber-400";
            case "low":
                return "bg-green-500/20 border-green-500/40 text-green-700 dark:text-green-400";
        }
    };

    const getRiskIcon = (level: "low" | "medium" | "high") => {
        switch (level) {
            case "high":
                return <AlertTriangle className="h-4 w-4" />;
            case "medium":
                return <AlertCircle className="h-4 w-4" />;
            case "low":
                return <CheckCircle2 className="h-4 w-4" />;
        }
    };

    if (riskData.totalTransactions === 0) {
        return (
            <Card className="border-dashed">
                <CardContent className="py-8 text-center">
                    <AlertCircle className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">
                        Run a compliance audit to see the risk heatmap
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-primary" />
                            Risk Heatmap
                        </CardTitle>
                        <CardDescription>
                            Transaction risk analysis by category
                        </CardDescription>
                    </div>
                    <Badge
                        variant="outline"
                        className={`text-lg px-4 py-1 ${riskData.overallRisk > 50
                                ? "border-red-500 text-red-500"
                                : riskData.overallRisk > 25
                                    ? "border-amber-500 text-amber-500"
                                    : "border-green-500 text-green-500"
                            }`}
                    >
                        {riskData.overallRisk}% Risk
                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                {/* Overall Risk Meter */}
                <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Overall Risk Level</span>
                        <span className="text-sm text-muted-foreground">
                            {riskData.totalTransactions} transactions analyzed
                        </span>
                    </div>
                    <div className="relative h-4 rounded-full overflow-hidden bg-gradient-to-r from-green-500 via-amber-500 to-red-500">
                        <div
                            className="absolute top-0 bottom-0 w-1 bg-white shadow-lg border-2 border-gray-800 rounded transition-all"
                            style={{ left: `${Math.min(riskData.overallRisk, 98)}%` }}
                        />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                        <span>Low Risk</span>
                        <span>Medium</span>
                        <span>High Risk</span>
                    </div>
                </div>

                {/* Category Risk Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {riskData.cells.map((cell) => (
                        <div
                            key={cell.category}
                            className={`p-4 rounded-lg border-2 transition-all hover:scale-105 ${getRiskColor(
                                cell.riskLevel
                            )}`}
                        >
                            <div className="flex items-center gap-2 mb-2">
                                {getRiskIcon(cell.riskLevel)}
                                <span className="font-medium text-sm truncate">{cell.category}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-2xl font-bold">{cell.count}</span>
                                <Badge variant="secondary" className="text-xs">
                                    {cell.percentage}% high
                                </Badge>
                            </div>
                            <Progress
                                value={100 - cell.percentage}
                                className="h-1.5 mt-2"
                            />
                        </div>
                    ))}
                </div>

                {/* Risk Legend */}
                <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                        <span className="text-xs text-muted-foreground">Low Risk</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-amber-500" />
                        <span className="text-xs text-muted-foreground">Medium Risk</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500" />
                        <span className="text-xs text-muted-foreground">High Risk</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
