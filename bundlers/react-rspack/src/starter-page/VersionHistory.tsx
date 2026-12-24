import { useState } from 'react';
import { SAMPLE_VERSIONS } from './content';
import { Icon } from './Icon';

export function VersionHistory() {
  const [live, setLive] = useState(SAMPLE_VERSIONS[0].version);

  return (
    <div className="zw-card zw-versions">
      <div className="zw-card-head">
        <Icon name="history" size={18} />
        <h3>Version History</h3>
        <span className="zw-badge">Sample data</span>
      </div>
      <fieldset>
        <legend>Live version in this sample</legend>
        {SAMPLE_VERSIONS.map(({ version, source }, index) => (
          <label key={version} className="zw-version">
            <input
              type="radio"
              name="zw-version"
              value={version}
              checked={version === live}
              onChange={() => setLive(version)}
            />
            <span>
              <b>{version}</b>
              <code>{source}</code>
            </span>
            {version === live ? (
              <span className="zw-live">
                <Icon name="check" />
                Live
              </span>
            ) : (
              <span className="zw-roll">
                <Icon name="undo" size={14} />
                {index === 0 ? 'Restore' : 'Roll back'}
              </span>
            )}
          </label>
        ))}
      </fieldset>
      <p className="zw-note">
        <b>No rebuild</b>
        One click points the edge at an existing immutable version. Zephyr does not redeploy the
        files.
      </p>
    </div>
  );
}
