import { IonChip, IonContent, IonPage } from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { ProductCard } from '../components/ProductCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { getRecommendations, type RecommendationFilters } from '../services/productService';
import type { FaceShape, Gender, Product } from '../types';
import './Recommendations.css';

type PriceFilter = RecommendationFilters['price'];

const FACE: Array<FaceShape | 'Any'> = ['Any', 'Oval', 'Round', 'Square', 'Heart'];
const GENDERS: Array<Gender | 'Any'> = ['Any', 'Men', 'Women', 'Unisex'];
const PRICES: PriceFilter[] = ['Any', '<1500', '1500-3000', '3000+'];

export default function Recommendations() {
  const navigate = useNavigate();
  const [face, setFace] = useState<FaceShape | 'Any'>('Any');
  const [gender, setGender] = useState<Gender | 'Any'>('Any');
  const [price, setPrice] = useState<PriceFilter>('Any');
  const [items, setItems] = useState<Product[] | null>(null);

  const filters = useMemo<RecommendationFilters>(
    () => ({ faceShape: face, gender, price }),
    [face, gender, price]
  );

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    (async () => {
      const data = await getRecommendations(filters);
      if (!cancelled) setItems(data);
    })();
    return () => {
      cancelled = true;
    };
  }, [filters]);

  return (
    <IonPage>
      <AppHeader title="Frame Recommendations" defaultHref="/home" />
      <IonContent fullscreen className="reco-page">
        <div className="reco-page__section page-pad">
          <p className="caption reco-page__label">Face Shape</p>
          <div className="reco-page__chips">
            {FACE.map((v) => (
              <IonChip
                key={v}
                outline={face !== v}
                color={face === v ? 'primary' : 'medium'}
                onClick={() => setFace(v)}
              >
                {v}
              </IonChip>
            ))}
          </div>
        </div>

        <div className="reco-page__section page-pad">
          <p className="caption reco-page__label">Gender</p>
          <div className="reco-page__chips">
            {GENDERS.map((v) => (
              <IonChip
                key={v}
                outline={gender !== v}
                color={gender === v ? 'primary' : 'medium'}
                onClick={() => setGender(v)}
              >
                {v}
              </IonChip>
            ))}
          </div>
        </div>

        <div className="reco-page__section page-pad">
          <p className="caption reco-page__label">Price</p>
          <div className="reco-page__chips">
            {PRICES.map((v) => (
              <IonChip
                key={v}
                outline={price !== v}
                color={price === v ? 'primary' : 'medium'}
                onClick={() => setPrice(v)}
              >
                {v === 'Any' ? 'Any' : v === '<1500' ? '<₹1500' : v === '1500-3000' ? '₹1500–3000' : '₹3000+'}
              </IonChip>
            ))}
          </div>
        </div>

        <div className="reco-page__grid page-pad">
          {items
            ? items.map((p) => (
                <ProductCard key={p.id} product={p} onView={(id) => navigate(`/product/${id}`)} />
              ))
            : [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>

        {items && items.length === 0 ? (
          <div className="reco-page__empty page-pad">
            <p className="h2">No frames match</p>
            <p className="caption">Try changing filters to see more options.</p>
          </div>
        ) : null}
      </IonContent>
    </IonPage>
  );
}
