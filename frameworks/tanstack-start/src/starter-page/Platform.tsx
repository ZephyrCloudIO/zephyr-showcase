import { CAPABILITIES, NEXT_STEPS } from './content';
import { ExternalLink } from './ExternalLink';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

export function Platform() {
  return (
    <section className="zw-section">
      <SectionHeading
        eyebrow="Platform discovery"
        title="One plugin today. The whole platform when you need it."
        text="This starter uses one capability. These are the next four."
      />
      <div className="zw-grid">
        {CAPABILITIES.map(({ icon, title, text, note, tags }) => (
          <article key={title} className="zw-card">
            <span className="zw-tile">
              <Icon name={icon} size={20} />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
            <div className="zw-foot">
              {note && <code>{note}</code>}
              {tags?.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
      <div className="zw-next">
        <div>
          <p className="zw-eyebrow">Next step</p>
          <h2>Ready to compose more than one app?</h2>
          <p>
            Move from a standalone starter to a federated storefront. Zephyr deploys every remote.
          </p>
        </div>
        {NEXT_STEPS.map(({ icon, title, path, detail, href }) => (
          <ExternalLink key={href} href={href}>
            <span className="zw-tile">
              <Icon name={icon} size={18} />
            </span>
            <Icon name="arrow" />
            <b>{title}</b>
            <code>{path}</code>
            <small>{detail}</small>
          </ExternalLink>
        ))}
      </div>
    </section>
  );
}
