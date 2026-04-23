import { IonButton } from '@ionic/react';
import type { Product } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
  onView: (id: string) => void;
}

export function ProductCard({ product, onView }: ProductCardProps) {
  return (
    <article className="product-card card-surface">
      <button
        type="button"
        className="product-card__media btn-press"
        onClick={() => onView(product.id)}
      >
        <img src={product.images[0]} alt="" loading="lazy" />
      </button>
      <div className="product-card__body">
        <h3 className="product-card__name">{product.name}</h3>
        <p className="product-card__price">{formatCurrency(product.price)}</p>
        <IonButton
          size="small"
          fill="outline"
          className="secondary-btn"
          onClick={() => onView(product.id)}
        >
          View
        </IonButton>
      </div>
    </article>
  );
}
