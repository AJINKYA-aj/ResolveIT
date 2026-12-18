import { STATUS_STYLES } from '../../utils/constants';
export default function StatusBadge({ status }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status] || STATUS_STYLES.Submitted}`}>{status}</span>;
}
