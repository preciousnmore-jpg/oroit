'use client';
import React, { useState } from 'react';
import styles from './PricingToggle.module.css';

export default function PricingToggle() {
  const [isAnnual, setIsAnnual] = useState(false);

  const plans = [
    {
      name: 'Basic',
      composition: '선생님 1 + 학생 2',
      monthlyPrice: '9,800',
      annualPrice: '88,200',
      isPopular: false
    },
    {
      name: 'Standard',
      composition: '선생님 1 + 학생 10',
      monthlyPrice: '39,800',
      annualPrice: '358,200',
      isPopular: true
    },
    {
      name: 'Pro',
      composition: '선생님 1 + 학생 50',
      monthlyPrice: '94,500',
      annualPrice: '850,500',
      isPopular: false
    }
  ];

  return (
    <div className={styles.container}>
      <div className={styles.toggleWrapper}>
        <span className={!isAnnual ? styles.activeLabel : styles.label}>월간</span>
        <button 
          className={styles.toggleBtn} 
          onClick={() => setIsAnnual(!isAnnual)}
          aria-label="Toggle pricing"
        >
          <div className={`${styles.toggleCircle} ${isAnnual ? styles.annual : ''}`} />
        </button>
        <span className={isAnnual ? styles.activeLabel : styles.label}>연간</span>
      </div>

      <div className={styles.cardsGrid}>
        {plans.map((plan) => (
          <div key={plan.name} className={`${styles.card} ${plan.isPopular ? styles.popularCard : ''}`}>
            {plan.isPopular && <div className={styles.popularBadge}>인기</div>}
            {isAnnual && <div className={styles.discountBadge}>25% 할인</div>}
            
            <h3 className={styles.planName}>{plan.name}</h3>
            <p className={styles.composition}>{plan.composition}</p>
            
            <div className={styles.priceWrapper}>
              <span className={styles.price}>
                {isAnnual ? plan.annualPrice : plan.monthlyPrice}
              </span>
              <span className={styles.period}>원{isAnnual ? '/년' : '/월'}</span>
            </div>
            
            <a href="/login" className={`${styles.btn} ${plan.isPopular ? styles.btnPrimary : styles.btnSecondary}`}>
              시작하기
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
