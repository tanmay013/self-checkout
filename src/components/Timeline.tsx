import { IonIcon } from '@ionic/react';
import { checkmark } from 'ionicons/icons';
import type { OrderTimelineStep } from '../types';
import './Timeline.css';

interface TimelineProps {
  steps: OrderTimelineStep[];
}

export function Timeline({ steps }: TimelineProps) {
  return (
    <ol className="timeline">
      {steps.map((step, index) => (
        <li key={step.key} className="timeline__item">
          <div className="timeline__rail" aria-hidden>
            {index < steps.length - 1 ? <span className="timeline__line" /> : null}
          </div>
          <div
            className={`timeline__node ${
              step.state === 'done'
                ? 'timeline__node--done'
                : step.state === 'current'
                  ? 'timeline__node--current'
                  : 'timeline__node--pending'
            }`}
          >
            {step.state === 'done' ? <IonIcon icon={checkmark} /> : null}
          </div>
          <div className="timeline__content">
            <div className="timeline__title">{step.title}</div>
            <div className="caption">{step.timestamp}</div>
            <p className="timeline__desc">{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
