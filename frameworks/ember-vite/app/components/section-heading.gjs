/** @type {import('@ember/component/template-only').TOC<{ Args: { eyebrow: string, title: string }, Blocks: { default: [] } }>} */
const SectionHeading = <template>
  <div class="zw-head">
    <p class="zw-eyebrow">{{@eyebrow}}</p>
    <h2>{{@title}}</h2>
    <p>{{yield}}</p>
  </div>
</template>;

export default SectionHeading;
