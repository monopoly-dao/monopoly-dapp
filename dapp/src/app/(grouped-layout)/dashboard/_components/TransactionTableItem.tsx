import { TransactionResponse } from '@/api/profile/profileApiTypes';
import { numberOrUnavailable, transactionLabel } from '@/lib/account-display';

export default function TransactionTableItem({
  transaction,
}: {
  transaction: TransactionResponse;
}) {
  const details = transaction.property?.propertyDetails;
  const date = Date.parse(transaction.created_at);
  const type = transaction.type as string;
  const unitEvent = ['bought', 'boughtListed', 'sold', 'listed'].includes(type);
  return (
    <tr className='border-b border-medium-grey text-sm'>
      <td className='px-3 sm:px-5 py-4 font-medium'>
        {details?.name || details?.symbol || '—'}
      </td>
      <td className='px-3 sm:px-5 py-4'>{transactionLabel(type)}</td>
      <td className='px-3 sm:px-5 py-4 whitespace-nowrap'>
        {Number.isFinite(date)
          ? new Intl.DateTimeFormat('en-GB', {
              dateStyle: 'medium',
              timeZone: 'UTC',
            }).format(date)
          : '—'}
      </td>
      <td className='px-3 sm:px-5 py-4 text-right tabular-nums'>
        {unitEvent
          ? numberOrUnavailable(transaction.amount?.$numberDecimal)
          : '—'}
      </td>
    </tr>
  );
}
