import { useEffect, useState } from 'react';

export default function MotivationalBanner({ quotes }) {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * quotes.length));

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % quotes.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [quotes.length]);

  return <div className="motivational-banner">{quotes[index]}</div>;
}
