import { getGraphRevenue } from '@/actions/get-graph-revenue'
import { getSalesCount } from '@/actions/get-sales-count'
import { getStockCount } from '@/actions/get-stock-count'
import { getTotalRevenue } from '@/actions/get-total-revenue'
import { Overview } from '@/components/overview'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Heading } from '@/components/ui/heading'
import { Separator } from '@/components/ui/separator'
import { formatIDR } from '@/lib/utils'
import { CreditCard, Package, Wallet } from 'lucide-react'

export default async function DashboardPage() {
   const totalRevenue = await getTotalRevenue()
   const graphRevenue = await getGraphRevenue()
   const salesCount = await getSalesCount()
   const stockCount = await getStockCount()

   return (
      <div className="flex-col">
         <div className="flex-1 space-y-4 pt-4">
            <Heading
               title="Dashboard"
               description="Ringkasan performa kedai Seblak Nampol"
            />
            <Separator />
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
               <Card className="rounded-2xl">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                     <CardTitle className="text-sm font-medium text-muted-foreground">
                        Total Revenue
                     </CardTitle>
                     <span className="bg-primary/10 text-primary p-2 rounded-xl">
                        <Wallet className="h-4 w-4" />
                     </span>
                  </CardHeader>
                  <CardContent>
                     <div className="font-display text-2xl font-extrabold tabular-nums">
                        {formatIDR(totalRevenue)}
                     </div>
                  </CardContent>
               </Card>
               <Card className="rounded-2xl">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                     <CardTitle className="text-sm font-medium text-muted-foreground">
                        Sales
                     </CardTitle>
                     <span className="bg-primary/10 text-primary p-2 rounded-xl">
                        <CreditCard className="h-4 w-4" />
                     </span>
                  </CardHeader>
                  <CardContent>
                     <div className="font-display text-2xl font-extrabold tabular-nums">
                        +{salesCount}
                     </div>
                  </CardContent>
               </Card>
               <Card className="rounded-2xl">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                     <CardTitle className="text-sm font-medium text-muted-foreground">
                        Products In Stock
                     </CardTitle>
                     <span className="bg-primary/10 text-primary p-2 rounded-xl">
                        <Package className="h-4 w-4" />
                     </span>
                  </CardHeader>
                  <CardContent>
                     <div className="font-display text-2xl font-extrabold tabular-nums">
                        {stockCount}
                     </div>
                  </CardContent>
               </Card>
            </div>
            <Card className="rounded-2xl">
               <CardHeader>
                  <CardTitle className="font-display text-lg">
                     Pendapatan Bulanan (IDR)
                  </CardTitle>
               </CardHeader>
               <CardContent className="pl-2">
                  <Overview data={graphRevenue} />
               </CardContent>
            </Card>
         </div>
      </div>
   )
}
