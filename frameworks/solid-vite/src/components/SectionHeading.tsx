export function SectionHeading(props: { eyebrow: string; title: string; text: string }) {
  return (
    <div class="zw-head">
      <p class="zw-eyebrow">{props.eyebrow}</p>
      <h2>{props.title}</h2>
      <p>{props.text}</p>
    </div>
  );
}
