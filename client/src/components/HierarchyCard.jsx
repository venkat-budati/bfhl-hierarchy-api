import TreeNode from './TreeNode.jsx';

export default function HierarchyCard({ hierarchy }) {
  const [treeRoot, treeChildren] = Object.entries(hierarchy.tree || {})[0] || [
    hierarchy.root,
    {},
  ];

  return (
    <article className={`hierarchy-card ${hierarchy.has_cycle ? 'hierarchy-card-cycle' : ''}`}>
      <div className="hierarchy-header">
        <div>
          <p className="section-kicker">Hierarchy</p>
          <h3>{hierarchy.root}</h3>
        </div>

        <div className="badge-row">
          {hierarchy.has_cycle ? (
            <span className="pill pill-danger">Cycle detected</span>
          ) : (
            <span className="pill pill-success">Depth {hierarchy.depth}</span>
          )}
        </div>
      </div>

      {hierarchy.has_cycle ? (
        <div className="cycle-panel">
          <p>This connected group contains a cycle, so the API returns an empty tree by design.</p>
          <pre className="code-block">{JSON.stringify(hierarchy, null, 2)}</pre>
        </div>
      ) : (
        <>
          <div className="tree-visual">
            <ul className="tree-list">
              <TreeNode label={treeRoot} childrenMap={treeChildren} />
            </ul>
          </div>
          <pre className="code-block">{JSON.stringify(hierarchy.tree, null, 2)}</pre>
        </>
      )}
    </article>
  );
}
