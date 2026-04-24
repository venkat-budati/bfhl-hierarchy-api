export default function TreeNode({ label, childrenMap }) {
  const entries = Object.entries(childrenMap || {});

  return (
    <li>
      <div className="tree-pill">{label}</div>
      {entries.length > 0 ? (
        <ul>
          {entries.map(([childLabel, grandChildren]) => (
            <TreeNode
              key={`${label}-${childLabel}`}
              label={childLabel}
              childrenMap={grandChildren}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
