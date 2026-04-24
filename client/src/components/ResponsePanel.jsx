import HierarchyCard from './HierarchyCard.jsx';

function renderList(items, emptyLabel) {
  if (items.length === 0) {
    return <span className="empty-chip">{emptyLabel}</span>;
  }

  return items.map((item, index) => (
    <span className="diagnostic-chip" key={`${item}-${index}`}>
      {item}
    </span>
  ));
}

export default function ResponsePanel({ response, error, isSubmitting, latencyMs }) {
  if (isSubmitting) {
    return (
      <section className="card status-card">
        <p className="section-kicker">Processing</p>
        <h2>Evaluating hierarchy groups</h2>
        <p>
          The frontend is waiting for the `/bfhl` response and will render trees, cycles, and
          summary metrics as soon as the API returns.
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="card status-card error-card">
        <p className="section-kicker">API error</p>
        <h2>Request could not be completed</h2>
        <p>{error}</p>
      </section>
    );
  }

  if (!response) {
    return (
      <section className="card status-card">
        <p className="section-kicker">Ready</p>
        <h2>Submit any edge list to inspect the response</h2>
        <p>
          The result panel will show the formatted API response, summary cards, diagnostics, and a
          visual hierarchy view for every processed group.
        </p>
      </section>
    );
  }

  return (
    <section className="response-stack">
      <div className="card response-header-card">
        <div className="card-header">
          <div>
            <p className="section-kicker">Response</p>
            <h2>BFHL analysis result</h2>
          </div>
          <div className="badge-row">
            <span className="pill">{latencyMs ? `${latencyMs} ms` : 'Live'}</span>
            <span className="pill pill-success">{response.hierarchies.length} groups</span>
          </div>
        </div>

        <div className="identity-grid">
          <div className="identity-item">
            <span className="identity-label">user_id</span>
            <strong>{response.user_id}</strong>
          </div>
          <div className="identity-item">
            <span className="identity-label">email_id</span>
            <strong>{response.email_id}</strong>
          </div>
          <div className="identity-item">
            <span className="identity-label">college_roll_number</span>
            <strong>{response.college_roll_number}</strong>
          </div>
        </div>
      </div>

      <div className="summary-grid">
        <article className="card summary-card">
          <span className="summary-label">Valid trees</span>
          <strong>{response.summary.total_trees}</strong>
        </article>
        <article className="card summary-card">
          <span className="summary-label">Cyclic groups</span>
          <strong>{response.summary.total_cycles}</strong>
        </article>
        <article className="card summary-card">
          <span className="summary-label">Largest tree root</span>
          <strong>{response.summary.largest_tree_root || 'N/A'}</strong>
        </article>
      </div>

      <div className="diagnostic-grid">
        <article className="card diagnostic-card">
          <div className="card-header">
            <div>
              <p className="section-kicker">Diagnostics</p>
              <h2>Invalid entries</h2>
            </div>
            <span className="pill pill-danger">{response.invalid_entries.length}</span>
          </div>
          <div className="diagnostic-list">{renderList(response.invalid_entries, 'None')}</div>
        </article>

        <article className="card diagnostic-card">
          <div className="card-header">
            <div>
              <p className="section-kicker">Diagnostics</p>
              <h2>Duplicate edges</h2>
            </div>
            <span className="pill">{response.duplicate_edges.length}</span>
          </div>
          <div className="diagnostic-list">{renderList(response.duplicate_edges, 'None')}</div>
        </article>
      </div>

      <div className="hierarchy-grid">
        {response.hierarchies.map((hierarchy) => (
          <HierarchyCard
            key={`${hierarchy.root}-${hierarchy.has_cycle ? 'cycle' : hierarchy.depth}`}
            hierarchy={hierarchy}
          />
        ))}
      </div>

      <article className="card raw-response-card">
        <div className="card-header">
          <div>
            <p className="section-kicker">Reference</p>
            <h2>Raw API response</h2>
          </div>
          <span className="pill">JSON</span>
        </div>
        <pre className="code-block">{JSON.stringify(response, null, 2)}</pre>
      </article>
    </section>
  );
}
