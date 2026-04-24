import { IonChip, IonContent, IonPage } from '@ionic/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useTranslation } from '../i18n/useTranslation';
import { ProductCard } from '../components/ProductCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { getRecommendations, type RecommendationFilters } from '../services/productService';
import type { MessageKey } from '../i18n/messages';
import type { FaceShape, Gender, Product } from '../types';
import './Recommendations.css';

type PriceFilter = RecommendationFilters['price'];
type TFn = (key: MessageKey, params?: Record<string, string | number>) => string;

const FACE: Array<FaceShape | 'Any'> = ['Any', 'Oval', 'Round', 'Square', 'Heart'];
const GENDERS: Array<Gender | 'Any'> = ['Any', 'Men', 'Women', 'Unisex'];
const PRICES: PriceFilter[] = ['Any', '<1500', '1500-3000', '3000+'];

function faceChipLabel(t: TFn, v: FaceShape | 'Any') {
  if (v === 'Any') return t('reco.any');
  const key = `reco.face${v}` as MessageKey;
  return t(key);
}

function genderChipLabel(t: TFn, v: Gender | 'Any') {
  if (v === 'Any') return t('reco.any');
  if (v === 'Men') return t('reco.genderMen');
  if (v === 'Women') return t('reco.genderWomen');
  return t('reco.genderUnisex');
}

function priceChipLabel(t: TFn, v: PriceFilter) {
  if (v === 'Any') return t('reco.any');
  if (v === '<1500') return t('reco.priceLt1500');
  if (v === '1500-3000') return t('reco.priceMid');
  return t('reco.price3000Plus');
}

export default function Recommendations() {
  const navigate = useNavigate();
  const { t } = useTranslation();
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
      <AppHeader title={t('reco.title')} defaultHref="/home" />
      <IonContent fullscreen className="reco-page">
        <div className="reco-page__section page-pad">
          <p className="caption reco-page__label">{t('reco.faceShape')}</p>
          <div className="reco-page__chips">
            {FACE.map((v) => (
              <IonChip
                key={v}
                outline={face !== v}
                color={face === v ? 'primary' : 'medium'}
                onClick={() => setFace(v)}
              >
                {faceChipLabel(t, v)}
              </IonChip>
            ))}
          </div>
        </div>

        <div className="reco-page__section page-pad">
          <p className="caption reco-page__label">{t('reco.gender')}</p>
          <div className="reco-page__chips">
            {GENDERS.map((v) => (
              <IonChip
                key={v}
                outline={gender !== v}
                color={gender === v ? 'primary' : 'medium'}
                onClick={() => setGender(v)}
              >
                {genderChipLabel(t, v)}
              </IonChip>
            ))}
          </div>
        </div>

        <div className="reco-page__section page-pad">
          <p className="caption reco-page__label">{t('reco.budget')}</p>
          <div className="reco-page__chips">
            {PRICES.map((v) => (
              <IonChip
                key={v}
                outline={price !== v}
                color={price === v ? 'primary' : 'medium'}
                onClick={() => setPrice(v)}
              >
                {priceChipLabel(t, v)}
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
            <p className="h2">{t('reco.emptyTitle')}</p>
            <p className="caption">{t('reco.emptyHint')}</p>
          </div>
        ) : null}
      </IonContent>
    </IonPage>
  );
}
