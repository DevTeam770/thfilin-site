import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="page">
      <section className="hero-section">
        <div className="container hero-inner">
          <img src="/assets/site/hero.jpg" alt="הרבי מליובאוויטש" className="hero-image" />
          <div>
            <h1 className="hero-title">תניח לי – החיבור שלך, בלחיצת כפתור</h1>
          </div>
        </div>
      </section>

      <section className="container" style={{ marginTop: 32 }}>
        <div className="grid grid-2">
          <div className="card">
            <h2>מה זה מבצע תפילין?</h2>
            <p>
              בשנת 1967, הרבי מליובאוויטש יצא בקריאה לכל יהודי: להניח תפילין. הרבי הדגיש שזה לא רק עניין
              של מצווה, אלא כוח רוחני עצום שנותן הגנה וביטחון, במיוחד לחיילים שלנו בשטח. הנחת תפילין היא
              ה"אפוד הקרמי" של הנשמה.
            </p>
          </div>
          <div className="card">
            <h2>למה כאן ועכשיו?</h2>
            <p>
              אנחנו מנגישים לך את המצווה הזו בלי פילטרים ובלי לחץ. בלי קשר לדרגה, למקום או לרמת הדתיות –
              התפילין הן שלך. זה הרגע שלך לעצור, להניח, ולהתחבר לשורשים שמלווים אותנו אלפי שנים.
            </p>
          </div>
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <h2>החידוש שלנו: שליח אישי עד אליך</h2>
          <p>
            אין לך תפילין? לא יודע איך מניחים? לא צריך להסתבך. שליח מיוחד מטעמנו מוכן לצאת לדרך – אליך.
            רק תפתח קריאה, ואנחנו בדרך:
          </p>

          <div className="cta-box">
            <div className="cta-flash">מבצע מטורףףףף 100% הנחה</div>
            <Link to="/request/new" className="btn btn-primary cta-btn">
              פתח קריאה להנחת תפילין עכשיו
            </Link>
          </div>
        </div>

        <blockquote className="verse-quote">
          "וְרָאוּ כָּל עַמֵּי הָאָרֶץ כִּי שֵׁם ה' נִקְרָא עָלֶיךָ וְיָרְאוּ מִמֶּךָּ." (דברים כ"ח, י')
        </blockquote>
      </section>
    </div>
  );
}
