import { IonButton, IonChip, IonIcon, IonItem, IonLabel, useIonToast } from '@ionic/react';
import { addOutline, removeOutline, trashOutline } from 'ionicons/icons';
import { useState } from 'react';
import type { CartItem as CartLine } from '../types';
import { getUnitBreakdown, useCartStore } from '../store/useCartStore';
import { formatCurrency } from '../utils/formatCurrency';
import { visionLabel } from '../utils/pricing';
import './CartItem.css';

interface CartItemProps {
  item: CartLine;
}

export function CartItem({ item }: CartItemProps) {
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const [present] = useIonToast();
  const [open, setOpen] = useState(false);
  const b = getUnitBreakdown(item.product, item.lens);

  return (
    <div className="cart-item card-surface">
      <div className="cart-item__row">
        <img className="cart-item__thumb" src={item.product.images[0]} alt="" />
        <div className="cart-item__main">
          <h3 className="cart-item__title">{item.product.name}</h3>
          <IonChip className="cart-item__badge" color="primary">
            {visionLabel(item.lens.visionType)}
          </IonChip>
          <div className="cart-item__addons">
            {item.lens.antiGlare ? (
              <IonChip outline className="cart-item__mini">
                Anti-glare
              </IonChip>
            ) : null}
            {item.lens.scratchResistant ? (
              <IonChip outline className="cart-item__mini">
                Scratch-resistant
              </IonChip>
            ) : null}
          </div>
        </div>
        <IonButton
          fill="clear"
          aria-label="Remove item"
          className="cart-item__remove"
          onClick={() => {
            removeItem(item.id);
            present({
              message: 'Removed from cart',
              duration: 2000,
              position: 'bottom',
              color: 'dark',
            });
          }}
        >
          <IonIcon icon={trashOutline} color="danger" />
        </IonButton>
      </div>

      <IonItem
        lines="none"
        button
        detail={false}
        onClick={() => setOpen((v) => !v)}
        className="cart-item__toggle"
      >
        <IonLabel>Price breakdown (per unit)</IonLabel>
      </IonItem>
      {open ? (
        <div className="cart-item__breakdown">
          <div className="cart-item__breakdown-row">
            <span>Frame</span>
            <span>{formatCurrency(b.frame)}</span>
          </div>
          <div className="cart-item__breakdown-row">
            <span>Lens type</span>
            <span>{formatCurrency(b.vision)}</span>
          </div>
          <div className="cart-item__breakdown-row">
            <span>Add-ons</span>
            <span>{formatCurrency(b.addons)}</span>
          </div>
          <div className="cart-item__breakdown-row cart-item__breakdown-row--strong">
            <span>Unit total</span>
            <span>{formatCurrency(b.unit)}</span>
          </div>
        </div>
      ) : null}

      <div className="cart-item__footer">
        <div className="cart-item__stepper">
          <IonButton
            fill="outline"
            className="secondary-btn"
            onClick={() => updateQty(item.id, item.qty - 1)}
            disabled={item.qty <= 1}
          >
            <IonIcon slot="icon-only" icon={removeOutline} />
          </IonButton>
          <span className="cart-item__qty">{item.qty}</span>
          <IonButton
            fill="outline"
            className="secondary-btn"
            onClick={() => updateQty(item.id, item.qty + 1)}
          >
            <IonIcon slot="icon-only" icon={addOutline} />
          </IonButton>
        </div>
        <p className="cart-item__line-total">{formatCurrency(b.unit * item.qty)}</p>
      </div>
    </div>
  );
}
