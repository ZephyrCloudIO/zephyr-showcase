import { useState } from 'react';
import { DEPLOY_STAGES } from './content';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';
import { VersionHistory } from './VersionHistory';

export function DeployPipeline() {
  const [selected, setSelected] = useState(2);
  const stage = DEPLOY_STAGES[selected];

  return (
    <section className="zw-section">
      <SectionHeading
        eyebrow="5-stage deploy pipeline"
        title="From pnpm build to a promoted edge version"
        text="Select a stage to inspect it. Then roll back to a previous version and watch the edge switch with no rebuild."
      />
      <div className="zw-card zw-stages-card">
        <div className="zw-card-head">
          <h3>Deploy pipeline</h3>
          <span className="zw-badge">How each build works</span>
        </div>
        <fieldset className="zw-stages">
          <legend>Pipeline stage</legend>
          {DEPLOY_STAGES.map(({ icon, name, note }, index) => (
            <label key={name}>
              <input
                type="radio"
                name="zw-stage"
                value={index}
                checked={index === selected}
                onChange={() => setSelected(index)}
              />
              <span className="zw-stage-icon">
                <Icon name={icon} size={20} />
              </span>
              <b>
                {index + 1}. {name}
              </b>
              <code>{note}</code>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="zw-explorer">
        <div className="zw-card zw-detail">
          <div className="zw-card-head">
            <i>{selected + 1}</i>
            <h3>{stage.name}</h3>
            <code>
              stage {selected + 1} of {DEPLOY_STAGES.length}
            </code>
          </div>
          <p>{stage.text}</p>
          <dl>
            {stage.facts.map(({ term, value }) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <VersionHistory />
      </div>
    </section>
  );
}
