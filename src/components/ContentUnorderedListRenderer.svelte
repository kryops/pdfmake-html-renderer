<script lang="ts">
  import type { ContentUnorderedList } from 'pdfmake/interfaces'
  import { getListItemsToRender } from '../logic/list'
  import {
    getUnorderedListEntryStyleString,
    getUnorderedListStyleString,
    hasAlignedListMarkers,
  } from '../styling/list'
  import { getDocument } from '../context'
  import ContentRenderer from './ContentRenderer.svelte'

  export interface Props {
    node: ContentUnorderedList
  }

  let { node }: Props = $props()

  const document = $derived(getDocument())
  let entriesToRender = $derived(getListItemsToRender(node.ul))
</script>

<ul
  style={getUnorderedListStyleString(node)}
  class:phr-alignedMarkers={hasAlignedListMarkers(node, document.styles)}
>
  {#each entriesToRender as [entry, nextEntry]}
    <li style={getUnorderedListEntryStyleString(entry)}>
      <ContentRenderer node={entry} />
      {#if nextEntry}
        <ContentRenderer node={nextEntry} />
      {/if}
    </li>
  {/each}
</ul>

<style>
  ul {
    list-style-type: disc;
    margin: 0;
    padding-left: 1em;
  }

  li::marker {
    color: var(--marker-color);
  }

  /* Inline marker right before the aligned first line. The negative indent
     cancels its width, so that it does not shift the line. */
  .phr-alignedMarkers > li {
    list-style-position: inside;
    text-indent: -1em;
  }
</style>
