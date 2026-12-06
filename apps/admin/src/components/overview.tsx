'use client'

import { formatIDR } from '@/lib/utils'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

interface OverviewProps {
   data: any[]
}

export const Overview: React.FC<OverviewProps> = ({ data }) => {
   return (
      <ResponsiveContainer width="100%" height={350}>
         <BarChart data={data}>
            <XAxis
               dataKey="name"
               stroke="#888888"
               fontSize={12}
               tickLine={false}
               axisLine={false}
            />
            <YAxis
               stroke="#888888"
               fontSize={12}
               tickLine={false}
               axisLine={false}
               tickFormatter={(value) => formatIDR(value)}
            />
            <Bar dataKey="total" fill="#D92D20" radius={[4, 4, 0, 0]} />
         </BarChart>
      </ResponsiveContainer>
   )
}
