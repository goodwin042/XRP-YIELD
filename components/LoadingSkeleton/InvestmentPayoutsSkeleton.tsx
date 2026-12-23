import { CARD, DIVIDER, GREEN_TILE } from "../admin-dashboard/ui";

export default function InvestmentPayoutsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div>
        <div className="h-8 w-48 bg-muted rounded-lg animate-pulse"></div>
        <div className="mt-3 h-4 w-56 bg-muted rounded animate-pulse"></div>
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`${CARD} px-5 py-4`}>
            <div className={`w-fit p-2 rounded-xl ${GREEN_TILE}`}>
              <div className="h-5 w-5 rounded bg-emerald-500/20 animate-pulse"></div>
            </div>
            <div className="h-7 w-16 bg-muted rounded-lg animate-pulse mt-3"></div>
            <div className="h-3 w-24 bg-muted rounded animate-pulse mt-2"></div>
          </div>
        ))}
      </div>

      {/* Filters Skeleton */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="h-10 w-full lg:max-w-sm bg-muted rounded-2xl animate-pulse"></div>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto lg:flex-nowrap">
          <div className="h-10 w-full sm:w-[150px] bg-muted rounded-2xl animate-pulse"></div>
          <div className="h-10 w-full sm:w-[130px] bg-muted rounded-2xl animate-pulse"></div>
        </div>
      </div>

      {/* Payouts Table Skeleton */}
      <div className={CARD}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className={`text-muted-foreground text-[10px] font-bold uppercase tracking-wider border-b ${DIVIDER}`}>
              <tr>
                <th className="px-6 py-4">
                  <div className="h-3 w-16 bg-muted rounded animate-pulse"></div>
                </th>
                <th className="px-6 py-4">
                  <div className="h-3 w-16 bg-muted rounded animate-pulse"></div>
                </th>
                <th className="px-6 py-4">
                  <div className="h-3 w-16 bg-muted rounded animate-pulse"></div>
                </th>
                <th className="px-6 py-4">
                  <div className="h-3 w-16 bg-muted rounded animate-pulse"></div>
                </th>
                <th className="px-6 py-4">
                  <div className="h-3 w-16 bg-muted rounded animate-pulse"></div>
                </th>
                <th className="px-6 py-4">
                  <div className="h-3 w-12 bg-muted rounded animate-pulse"></div>
                </th>
                <th className="px-6 py-4 text-right">
                  <div className="h-3 w-20 bg-muted rounded animate-pulse ml-auto"></div>
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${DIVIDER}`}>
              {[...Array(20)].map((_, index) => (
                <tr key={index} className="group hover:bg-muted/50 transition-colors">
                  {/* Investor Skeleton */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-muted rounded-lg animate-pulse"></div>
                      <div className="w-8 h-8 bg-muted rounded-full animate-pulse"></div>
                      <div className="flex flex-col gap-1">
                        <div className="h-3 w-24 bg-muted rounded animate-pulse"></div>
                        <div className="h-3 w-32 bg-muted rounded animate-pulse"></div>
                      </div>
                    </div>
                  </td>

                  {/* Amount Skeleton */}
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="h-3 w-20 bg-muted rounded animate-pulse"></div>
                      <div className="h-3 w-12 bg-muted rounded animate-pulse"></div>
                    </div>
                  </td>

                  {/* Address Skeleton */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-muted rounded animate-pulse"></div>
                      <div className="h-3 w-24 bg-muted rounded animate-pulse"></div>
                    </div>
                  </td>

                  {/* Method Skeleton */}
                  <td className="px-6 py-4">
                    <div className="h-3 w-16 bg-muted rounded animate-pulse"></div>
                  </td>

                  {/* Status Skeleton */}
                  <td className="px-6 py-4">
                    <div className="h-6 w-16 bg-muted rounded-full animate-pulse"></div>
                  </td>

                  {/* Date Skeleton */}
                  <td className="px-6 py-4">
                    <div className="h-3 w-20 bg-muted rounded animate-pulse"></div>
                  </td>

                  {/* Actions Skeleton */}
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <div className="w-10 h-10 bg-muted rounded-lg animate-pulse"></div>
                      <div className="w-10 h-10 bg-muted rounded-lg animate-pulse"></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
