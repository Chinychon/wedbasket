export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 26h32M18 26c1 14 6 20 14 20s13-6 14-20" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M24 32h16M27 37h10" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Wordmark({ locale }: { locale: "en" | "zh" }) {
  return (
    <span className="wordmark">
      <strong>
        WedBasket <span className="zh-inline">婚篮</span>
      </strong>
      <small>{locale === "zh" ? "价格写在明处" : "Published prices"}</small>
    </span>
  );
}
