import './PriceRow.css';

interface PriceRowProps {
  label: string;
  value: string;
  strong?: boolean;
}

export function PriceRow({ label, value, strong }: PriceRowProps) {
  return (
    <div className={`price-row ${strong ? 'price-row--strong' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
