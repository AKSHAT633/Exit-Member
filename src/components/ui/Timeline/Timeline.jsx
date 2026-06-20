import styles from './Timeline.module.css';
import { CheckCircle2, Clock, Circle } from 'lucide-react';

export function Timeline({ currentStatus }) {
  const lifecycleMap = {
  Pending: ['Submitted', 'Leader Review'],
  Approved: ['Submitted', 'Approved', 'Clearance Done', 'Completed'],
  Completed: ['Submitted', 'Approved', 'Clearance Done', 'Completed'],
  Rejected: ['Submitted', 'Rejected'],
  Revoked: ['Submitted', 'Revoked'],
  Withdrawn: ['Submitted', 'Withdrawn']
};

const steps = lifecycleMap[currentStatus] || ['Submitted'];

let currentIndex = 0;

switch (currentStatus) {
  case 'Pending':
    currentIndex = 0;
    break;

  case 'Approved':
    currentIndex = 1;
    break;

  case 'Completed':
    currentIndex = 3;
    break;

  case 'Rejected':
    currentIndex = 1;
    break;

  case 'Revoked':
    currentIndex = 1;
    break;

  case 'Withdrawn':
    currentIndex = 1;
    break;

  default:
    currentIndex = 0;
}

  return (
    <div className={styles.timelineContainer}>
      <div className={styles.timeline}>
        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          return (
           <div key={step} className={styles.step}>
              <div className={styles.iconContainer}>
                {isCompleted ? (
                  <CheckCircle2 className={styles.iconCompleted} size={24} />
                ) : isCurrent ? (
                  <Clock className={styles.iconCurrent} size={24} />
                ) : (
                  <Circle className={styles.iconPending} size={24} />
                )}
                
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div className={`${styles.line} ${isCompleted ? styles.lineCompleted : ''}`} />
                )}
              </div>
              <div className={`${styles.label} ${isCurrent ? styles.labelCurrent : ''}`}>
                {step}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
