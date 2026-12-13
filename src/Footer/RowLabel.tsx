'use client'
import { Footer } from '@/payload-types'
import { RowLabelProps, useRowLabel } from '@payloadcms/ui'

export const RowLabel: React.FC<RowLabelProps> = () => {
  const data = useRowLabel<NonNullable<NonNullable<Footer['footerColumns']>[number]>>()

  const label = data?.data?.columnTitle
    ? `Footer column ${data.rowNumber !== undefined ? data.rowNumber + 1 : ''}: ${data.data.columnTitle}`
    : 'Row'

  return <div>{label}</div>
}
