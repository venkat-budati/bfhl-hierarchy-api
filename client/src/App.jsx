import { useState } from 'react';
import ResponsePanel from './components/ResponsePanel.jsx';
import { parseSubmissionInput } from './utils/requestParser.js';

const SAMPLE_INPUTS = {
  showcase: JSON.stringify(
    {
      data: [
        'A->B',
        'A->C',
        'B->D',
        'C->E',
        'E->F',
        'X->Y',
        'Y->Z',
        'Z->X',
        'P->Q',
        'Q->R',
        'G->H',
        'G->H',
        'G->I',
        'hello',
        '1->2',
        'A->',
      ],
    },
    null,
    2,
  ),
  cleanTree: JSON.stringify(
    {
      data: ['M->N', 'M->O', 'N->P', 'O->Q'],
    },
    null,
    2,
  ),
  cycleMix: ['A->B', 'B->C', 'C->A', 'D->E', 'E->F'].join('\n'),
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export default function App() {
  const [input, setInput] = useState(SAMPLE_INPUTS.showcase);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [latencyMs, setLatencyMs] = useState(null);

  const parsedInput = parseSubmissionInput(input);
  const requestPayload = parsedInput.payload || { data: [] };

  async function handleSubmit(event) {
    event.preventDefault();

    if (parsedInput.error) {
      setResponse(null);
      setLatencyMs(null);
      setError(parsedInput.error);
      return;
    }

    if (requestPayload.data.length === 0) {
      setResponse(null);
      setLatencyMs(null);
      setError('Add at least one edge before submitting the request.');
      return;
    }

    const startTime = performance.now();

    setIsSubmitting(true);
    setError('');

    try {
      const apiResponse = await fetch(`${API_BASE_URL}/bfhl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload),
      });

      const payload = await apiResponse.json().catch(() => ({}));

      if (!apiResponse.ok) {
        throw new Error(payload.error || 'The API returned an unexpected error.');
      }

      setLatencyMs(Math.round(performance.now() - startTime));
      setResponse(payload);
    } catch (submissionError) {
      setResponse(null);
      setLatencyMs(null);
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'Unable to reach the API. Please verify the backend is running.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function loadSampleInput(sampleKey) {
    setInput(SAMPLE_INPUTS[sampleKey]);
    setError('');
  }

  return (
    <div className="page-shell">
      <div className="page-glow page-glow-left" />
      <div className="page-glow page-glow-right" />

      <main className="app-shell">
        <section className="hero">
          <div className="eyebrow">SRM Full Stack Engineering Challenge</div>
          <h1>BFHL Hierarchy Console</h1>
          <p className="hero-copy">
            Submit edge lists, inspect trees and cyclic groups, and review duplicates, invalid
            entries, and summary metrics from a single polished workspace.
          </p>
        </section>

        <section className="workspace-grid">
          <form className="card form-card" onSubmit={handleSubmit}>
            <div className="card-header">
              <div>
                <p className="section-kicker">Input</p>
                <h2>Request input</h2>
              </div>
              <div className="badge-row">
                <span className="pill">{parsedInput.modeLabel}</span>
                <span className="pill pill-accent">{parsedInput.entryCount} entries</span>
              </div>
            </div>

            <label className="field-label" htmlFor="edge-input">
              Paste the full JSON body or enter raw edges one per line or comma separated.
            </label>
            <textarea
              id="edge-input"
              className="edge-textarea"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={'{\n  "data": ["A->B", "A->C", "B->D"]\n}'}
              spellCheck="false"
            />

            <div className="button-row">
              <button className="primary-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Analyzing...' : 'Submit to /bfhl'}
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={() => loadSampleInput('showcase')}
              >
                Showcase sample
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={() => loadSampleInput('cycleMix')}
              >
                Cycle sample
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={() => loadSampleInput('cleanTree')}
              >
                Clean tree
              </button>
            </div>

            <div className={`input-status ${parsedInput.error ? 'input-status-error' : ''}`}>
              {parsedInput.error
                ? parsedInput.error
                : `Detected ${parsedInput.modeLabel.toLowerCase()}. The preview panel shows the exact payload that will be sent to the API.`}
            </div>
          </form>

          <aside className="card preview-card">
            <div className="card-header">
              <div>
                <p className="section-kicker">Request preview</p>
                <h2>Submission snapshot</h2>
              </div>
              <span className="pill">POST /bfhl</span>
            </div>

            <div className="stat-grid">
              <div className="mini-stat">
                <span className="mini-stat-label">Mode</span>
                <strong>application/json</strong>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-label">CORS</span>
                <strong>Enabled</strong>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-label">Target</span>
                <strong>{API_BASE_URL || 'Same origin'}</strong>
              </div>
            </div>

            <pre className="code-block">
              {parsedInput.error
                ? parsedInput.error
                : JSON.stringify(requestPayload, null, 2)}
            </pre>

            <div className="preview-notes">
              <p>Validation rules covered by the API:</p>
              <ul className="notes-list">
                <li>Strict `X-&gt;Y` format with uppercase single-letter nodes.</li>
                <li>Duplicate pairs recorded once in `duplicate_edges`.</li>
                <li>Later parent edges are ignored when a child already has a parent.</li>
                <li>Cycles return an empty `tree` object with `has_cycle: true`.</li>
              </ul>
            </div>
          </aside>
        </section>

        <ResponsePanel
          response={response}
          error={error}
          isSubmitting={isSubmitting}
          latencyMs={latencyMs}
        />
      </main>
    </div>
  );
}
