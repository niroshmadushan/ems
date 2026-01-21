import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { getEffectiveUserIds } from "../helpers";

export const reportsRouter = createTRPCRouter({
    getStats: protectedProcedure
        .input(z.object({ timeRange: z.string().optional() }))
        .query(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const role = ctx.session.user.role;

            const effectiveUserIds = await getEffectiveUserIds(ctx, userId, role);

            // Define the base filter for PMs vs Others vs Heads
            let productFilter: any = {};
            let activityFilter: any = {};

            if (role === "ADMIN") {
                // Admin sees all
                productFilter = {};
                activityFilter = {};
            } else if (role === "PM") {
                // PM sees products they manage OR have responsibility on
                productFilter = {
                    OR: [
                        { managerId: userId },
                        { productresponsibility: { some: { userId: userId } } }
                    ]
                };
                activityFilter = { userId: userId };
            } else if (effectiveUserIds.length > 1) { // Implicit check for HEAD/Team lead
                // Head sees their team's items
                productFilter = {
                    OR: [
                        { managerId: userId },
                        { productresponsibility: { some: { userId: { in: effectiveUserIds } } } }
                    ]
                };
                activityFilter = { userId: { in: effectiveUserIds } };
            } else {
                // Regular employees only see what they are responsible for
                productFilter = {
                    productresponsibility: { some: { userId: userId } }
                };
                activityFilter = { userId: userId };
            }

            // parallel fetch for basic stats
            const [myProducts, recentActivities] = await Promise.all([
                ctx.db.product.count({ where: productFilter }),
                ctx.db.productresponsibility.count({ where: activityFilter })
            ]);

            return {
                totalProducts: myProducts,
                totalActivities: recentActivities,
                // Mock value for demonstration of the "Zip" UI
                completionRate: 85,
                pendingReview: 12
            };
        }),

    getActivityTrends: protectedProcedure
        .input(z.object({
            timeRange: z.string().optional(),
            filterUserId: z.string().optional()
        }))
        .query(async ({ ctx, input }) => {
            const timeRange = input.timeRange || '6M';
            // Mock data for LineChart - in production would aggregate groupBy date
            const allData = [
                { name: 'Jan', sales: 4000, poc: 2400, marketing: 2400 },
                { name: 'Feb', sales: 3000, poc: 1398, marketing: 2210 },
                { name: 'Mar', sales: 2000, poc: 9800, marketing: 2290 },
                { name: 'Apr', sales: 2780, poc: 3908, marketing: 2000 },
                { name: 'May', sales: 1890, poc: 4800, marketing: 2181 },
                { name: 'Jun', sales: 2390, poc: 3800, marketing: 2500 },
                { name: 'Jul', sales: 3490, poc: 4300, marketing: 2100 },
                { name: 'Aug', sales: 4200, poc: 5100, marketing: 2800 },
                { name: 'Sep', sales: 3800, poc: 4600, marketing: 2600 },
            ];

            if (timeRange === '1M') return allData.slice(-1);
            if (timeRange === '3M') return allData.slice(-3);
            if (timeRange === '6M') return allData.slice(-6);
            if (timeRange === '1Y') return allData; // Return all for 1Y/ALL
            return allData.slice(-6); // Default 6M
        }),

    getCategoryDistribution: protectedProcedure
        .input(z.object({
            timeRange: z.string().optional(),
            filterUserId: z.string().optional()
        }))
        .query(async ({ ctx, input }) => {
            // Mock data for PieChart
            return [
                { name: 'Sales Funnel', value: 400 },
                { name: 'POCs', value: 300 },
                { name: 'Marketing', value: 300 },
                { name: 'Training', value: 200 },
            ];
        }),

    getProductPerformance: protectedProcedure
        .input(z.object({
            timeRange: z.string().optional(),
            filterUserId: z.string().optional()
        }))
        .query(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const role = ctx.session.user.role;
            const effectiveUserIds = await getEffectiveUserIds(ctx, userId, role);

            let targetIds: string[] = [userId];

            // Filter Logic (Shared)
            if (role === "ADMIN") {
                targetIds = input.filterUserId ? [input.filterUserId] : [];
            } else if (effectiveUserIds.length > 1) {
                targetIds = input.filterUserId && effectiveUserIds.includes(input.filterUserId)
                    ? [input.filterUserId]
                    : effectiveUserIds;
            }

            // Determine filter based on role/team
            let whereClause = {};
            if (role === "ADMIN" && targetIds.length === 0) {
                whereClause = {};
            } else if (role === "PM" && targetIds.length === 1 && targetIds[0] === userId) {
                whereClause = { managerId: userId };
            } else {
                whereClause = { productresponsibility: { some: { userId: { in: targetIds } } } };
            }

            // Fetch real products to show real names
            const products = await ctx.db.product.findMany({
                where: whereClause,
                take: 5,
                include: {
                    _count: {
                        select: { productresponsibility: true }
                    }
                }
            });

            return products.map(p => ({
                name: p.name,
                // Use team size as a proxy for "Activity" for now
                activity: p._count.productresponsibility * 10
            }));
        }),

    getRecentActivityLogs: protectedProcedure
        .input(z.object({
            timeRange: z.string().optional(),
            filterUserId: z.string().optional()
        }))
        .query(async ({ ctx, input }) => {
            const timeRange = input.timeRange || '6M';
            const now = new Date();

            // Mock detailed activity log
            // In a real app, you would union queries from Sales, Marketing, POC, etc. tables
            const allLogs = [
                { id: 1, type: "Sales Funnel", description: "Closed deal with ABC Corp", date: new Date(), user: "Nirosh M.", status: "Completed" }, // Today
                { id: 2, type: "POC", description: "Demo for XYZ Ltd", date: new Date(now.getTime() - 86400000 * 2), user: "Sarah J.", status: "Pending" }, // 2 days ago
                { id: 3, type: "Marketing", description: "Q1 Campaign Launch", date: new Date(now.getTime() - 86400000 * 15), user: "Mike R.", status: "In Progress" }, // 15 days ago
                { id: 4, type: "Training", description: "Product V2 Workshop", date: new Date(now.getTime() - 86400000 * 45), user: "Nirosh M.", status: "Completed" }, // 45 days ago (1.5 months)
                { id: 5, type: "Key Account", description: "QBR with Partner", date: new Date(now.getTime() - 86400000 * 100), user: "Jenny P.", status: "Scheduled" }, // 100 days ago (3+ months)
                { id: 6, type: "Sales Funnel", description: "Renewed annual contract with GHI", date: new Date(now.getTime() - 86400000 * 200), user: "Alex T.", status: "Completed" }, // 200 days ago (6+ months)
            ];

            // Simple filter logic for mock data
            let cutoffDate = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 180); // Default 6 months
            if (timeRange === '1M') cutoffDate = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 30);
            if (timeRange === '3M') cutoffDate = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 90);
            if (timeRange === '6M') cutoffDate = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 180);
            if (timeRange === '1Y') cutoffDate = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 365);
            if (timeRange === 'ALL') cutoffDate = new Date(0); // Epoch

            return allLogs.filter(log => log.date >= cutoffDate);
        }),

    getFinancials: protectedProcedure
        .input(z.object({
            timeRange: z.string().optional(),
            filterUserId: z.string().optional()
        }))
        .query(async ({ ctx, input }) => {
            // Mock financial data (Budget vs ROI)
            return [
                { name: 'Product A', budget: 4000, roi: 2400 },
                { name: 'Product B', budget: 3000, roi: 1398 },
                { name: 'Product C', budget: 2000, roi: 9800 },
                { name: 'Product D', budget: 2780, roi: 3908 },
                { name: 'Product E', budget: 1890, roi: 4800 },
            ];
        }),

    getTeamMembers: protectedProcedure
        .query(async ({ ctx }) => {
            const userId = ctx.session.user.id;
            const role = ctx.session.user.role;

            // Only relevant for HEAD/ADMIN roles
            if (!role.endsWith("_HEAD") && role !== "SALES_HEAD" && role !== "ADMIN") {
                return [];
            }

            const effectiveUserIds = await getEffectiveUserIds(ctx, userId, role);

            // Fetch basic details for these users
            const members = await ctx.db.user.findMany({
                where: { id: { in: effectiveUserIds } },
                select: { id: true, name: true }
            });

            return members.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
        }),
});
