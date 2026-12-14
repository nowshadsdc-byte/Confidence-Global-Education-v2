'use client'
import { RowLabelProps, useRowLabel } from '@payloadcms/ui'

/** Shows "Name – Job title" on each collapsed team member in the admin. */
export const TeamRowLabel: React.FC<RowLabelProps> = () => {
  const { data, rowNumber } = useRowLabel<{ name?: string; jobTitle?: string }>()
  const number = rowNumber !== undefined ? `${rowNumber + 1}. ` : ''
  const text = [data?.name, data?.jobTitle].filter(Boolean).join(' – ')

  return <div>{text ? `${number}${text}` : `${number}Team member`}</div>
}
