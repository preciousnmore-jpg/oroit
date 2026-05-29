import Link from 'next/link';
import styles from './page.module.css';
import PricingToggle from '../components/PricingToggle';

export default function LandingPage() {
  return (
    <main className={styles.container}>
      {/* 1. Header */}
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>오롯</Link>
        <div className={styles.navRight}>
          <Link href="/login" className={styles.navLogin}>로그인</Link>
          <Link href="/login" className={styles.navBtn}>시작하기</Link>
        </div>
      </header>

      {/* 2. Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>오롯이 공부한<br />나의 집중시간</h1>
          <p className={styles.heroSubtitle}>
            오롯은 학생의 집중 시간을 측정해 학생 본인은 물론,<br />
            선생님과 부모님께 신뢰할 수 있는 리포트를 제공합니다.
          </p>
          <Link href="/login" className={styles.heroBtn}>시작하기</Link>
        </div>
        <div className={styles.heroImagePlaceholder}>
          <span className={styles.heroImageText}>Dashboard Preview</span>
        </div>
      </section>

      {/* 3. 핵심 기능 */}
      <section className={styles.features}>
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitle}>오롯의 핵심 기능</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <h3 className={styles.featureTitle}>OTR 측정</h3>
              <p className={styles.featureDesc}>
                마우스·키보드·탭 활동을 종합한 집중도 수치로 정확한 학습 상태를 파악하세요.
              </p>
            </div>
            <div className={styles.featureCard}>
              <h3 className={styles.featureTitle}>일일 리포트</h3>
              <p className={styles.featureDesc}>
                매일 학습 결과를 한눈에 확인하고, 공부 습관을 체계적으로 개선할 수 있습니다.
              </p>
            </div>
            <div className={styles.featureCard}>
              <h3 className={styles.featureTitle}>Chrome 확장</h3>
              <p className={styles.featureDesc}>
                설치 한 번으로 연동 끝. 복잡한 설정 없이 인강 시청 기록을 간편하게 측정합니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 대상별 혜택 */}
      <section className={styles.benefits}>
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitle}>누구에게 필요한가요?</h2>
          <div className={styles.benefitsGrid}>
            <div className={styles.benefitCard}>
              <h3 className={styles.featureTitle}>학생</h3>
              <p className={styles.featureDesc}>
                내 공부 습관을 숫자로 확인하고 스스로 개선해요. 성취감을 느끼며 집중력을 기릅니다.
              </p>
            </div>
            <div className={styles.benefitCard}>
              <h3 className={styles.featureTitle}>학부모</h3>
              <p className={styles.featureDesc}>
                아이가 얼마나 집중했는지 매일 리포트로 확인해요. 믿음직한 학습 데이터를 제공합니다.
              </p>
            </div>
            <div className={styles.benefitCard}>
              <h3 className={styles.featureTitle}>선생님/강사</h3>
              <p className={styles.featureDesc}>
                학생별 집중도를 한눈에 파악하고 지도해요. 객관적인 데이터로 개별 맞춤 상담이 가능해집니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 요금제 */}
      <section className={styles.pricing}>
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitle}>합리적인 요금제</h2>
          <PricingToggle />
        </div>
      </section>

      {/* 6. 하단 CTA */}
      <section className={styles.cta}>
        <h2 className={styles.ctaTitle}>지금 바로 시작해보세요</h2>
        <p className={styles.ctaSubtitle}>설치까지 3분, 오늘부터 오롯이 함께합니다.</p>
        <Link href="/login" className={styles.ctaBtn}>시작하기</Link>
      </section>

      {/* 7. Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerInfo}>
            <span className={styles.footerLogo}>오롯 (Oroit)</span>
            <span className={styles.footerCompany}>프리시어스앤모어 컴퍼니</span>
          </div>
          <div className={styles.footerLinks}>
            <a href="#" className={styles.footerLink}>이용약관</a>
            <a href="#" className={styles.footerLink}>개인정보처리방침</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
