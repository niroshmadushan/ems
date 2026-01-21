export async function getEffectiveUserIds(ctx: any, userId: string, role: string) {
    const targetUserIds = new Set<string>();
    targetUserIds.add(userId);

    if (role.endsWith("_HEAD") || role === "SALES_HEAD") {
        // 1. Recursive Downline Fetch (Hierarchy)
        let queue = [userId];
        const visited = new Set<string>();
        visited.add(userId);

        while (queue.length > 0) {
            const currentLevelIds = [...queue];
            queue = [];

            const directReports = await ctx.db.user.findMany({
                where: { reportingToId: { in: currentLevelIds } },
                select: { id: true }
            });

            for (const report of directReports) {
                if (!visited.has(report.id)) {
                    visited.add(report.id);
                    targetUserIds.add(report.id);
                    queue.push(report.id);
                }
            }
        }

        // 2. Role-Based Fallback (Department)
        const roleMap: Record<string, string[]> = {
            "MARKETING_HEAD": ["MARKETING_EMP"],
            "CHANEL_HEAD": ["CHANEL_EMP"],
            "FINANCE_HEAD": ["FINANCE_EMP"],
            "DIGITAL_HEAD": ["DIGITAL_EMP"],
            "PRESALES_HEAD": ["PRESALES_EMP"],
            "SALES_HEAD": ["PM", "BU_HEAD"]
        };

        const targetSubRoles = roleMap[role];
        if (targetSubRoles) {
            const departmentUsers = await ctx.db.user.findMany({
                where: { role: { in: targetSubRoles }, OR: [{ status: "ACTIVE" }, { status: "DEACTIVATED" }] },
                select: { id: true }
            });
            departmentUsers.forEach((u: { id: string }) => targetUserIds.add(u.id));
        }
    }
    return Array.from(targetUserIds);
}
