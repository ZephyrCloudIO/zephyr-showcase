import { useState } from 'react';
import { CONFIG_VIEWS, type BundlerConfig, type BundlerId, type ConfigView } from './content';
import { CopyButton } from './CopyButton';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

/** The first config is the one that opens first. */
export function ConfigInspector({ configs }: { configs: BundlerConfig[] }) {
  const [selected, setSelected] = useState<BundlerId>(configs[0].id);
  const [view, setView] = useState<ConfigView>('split');
  const config = configs.find(({ id }) => id === selected) ?? configs[0];
  const configWithZephyr = config.lines
    .filter((line) => !line.startsWith('-'))
    .map((line) => line.slice(1))
    .join('\n');

  return (
    <section className="zw-section">
      <SectionHeading
        eyebrow="Integration inspector"
        title="3 Lines to Edge"
        text="Pick your bundler and compare the config before and after Zephyr. For most bundlers, the change is one install, one import and one function call."
      />
      <div className="zw-card zw-inspector">
        <div className="zw-toolbar">
          <fieldset className="zw-tabs">
            <legend>Bundler</legend>
            {configs.map(({ id, label }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="zw-bundler"
                  value={id}
                  checked={id === selected}
                  onChange={() => setSelected(id)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <fieldset className="zw-views">
            <legend>Config view</legend>
            {CONFIG_VIEWS.map(({ id, label }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="zw-view"
                  value={id}
                  checked={id === view}
                  onChange={() => setView(id)}
                />
                {label}
              </label>
            ))}
          </fieldset>
          <CopyButton key={config.id} value={configWithZephyr} label="Copy Config" />
        </div>
        <div className="zw-diff" data-view={view}>
          {view !== 'after' && <ConfigPane config={config} side="before" />}
          {view !== 'before' && <ConfigPane config={config} side="after" />}
        </div>
        <ol className="zw-steps">
          {config.steps.map(({ title, detail }, index) => (
            <li key={title}>
              <i>{index + 1}</i>
              <b>{title}</b>
              <code>{detail}</code>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ConfigPane({ config, side }: { config: BundlerConfig; side: 'before' | 'after' }) {
  const [mark, hidden] = side === 'before' ? ['-', '+'] : ['+', '-'];
  const lines = config.lines.filter((line) => !line.startsWith(hidden));
  const added = config.lines.filter((line) => line.startsWith('+')).length;

  return (
    <div className={`zw-pane zw-pane-${side}`}>
      <div className="zw-pane-head">
        <Icon name="file" size={14} />
        <code>{config.file}</code>
        {side === 'before' ? (
          <span className="zw-badge">Before</span>
        ) : (
          <span className="zw-badge zw-green">With Zephyr · +{added} lines</span>
        )}
      </div>
      <div
        className="zw-code"
        tabIndex={0}
        role="region"
        aria-label={`${config.file}, ${side === 'before' ? 'before' : 'with Zephyr'}`}
      >
        {lines.map((line, index) => {
          const changed = line.startsWith(mark);
          return (
            <span key={index} className={changed ? `zw-line zw-${side}` : 'zw-line'}>
              <i>{index + 1}</i>
              <b>{changed && (side === 'before' ? '−' : '+')}</b>
              <code>{line.slice(1) || ' '}</code>
            </span>
          );
        })}
      </div>
    </div>
  );
}
