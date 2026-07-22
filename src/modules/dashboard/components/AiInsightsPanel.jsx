export default function AiInsightsPanel({ ai }) {
  if (!ai) return null

  return (
    <section className="erp-ai">
      <header className="erp-ai__header">
        <div>
          <h3>AI Business Insights</h3>
          <p>Generated from live ERP postings — sales, purchase, GL, and inventory.</p>
        </div>
      </header>

      <div className="erp-ai__grid">
        <div className="erp-ai__block">
          <h4>Summary & insights</h4>
          <ul>
            {(ai.insights || []).map((item) => (
              <li key={item.id} className={`erp-ai__item erp-ai__item--${item.tone || 'info'}`}>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="erp-ai__block">
          <h4>Risk detection</h4>
          <ul>
            {(ai.risks || []).length === 0 && <li className="erp-ai__item">No material risks detected from current balances.</li>}
            {(ai.risks || []).map((item) => (
              <li key={item.id} className={`erp-ai__item erp-ai__item--${item.severity || 'medium'}`}>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="erp-ai__block">
          <h4>Smart suggestions</h4>
          <ul>
            {(ai.suggestions || []).map((item) => (
              <li key={item.id} className="erp-ai__item erp-ai__item--info">
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="erp-ai__block">
          <h4>Smart notifications</h4>
          <ul>
            {(ai.notifications || []).map((item) => (
              <li key={item.id} className={`erp-ai__item erp-ai__item--${item.level || 'info'}`}>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
