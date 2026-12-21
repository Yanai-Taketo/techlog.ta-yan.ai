import { renderMermaidSVG } from 'beautiful-mermaid';
import { visit } from 'unist-util-visit';

// Shiki の処理前に図を生成。画像として埋め込み、SVG の CSS と ID を記事から隔離する。
export function remarkMermaid() {
  return (tree, file) => {
    let heading = '';
    visit(tree, (node, index, parent) => {
      if (node.type === 'heading') {
        heading = node.children.map(child => child.value ?? '').join('');
      }
      if (node.type !== 'code' || node.lang !== 'mermaid') return;
      try {
        const svg = renderMermaidSVG(node.value, { padding: 16, font: 'sans-serif' })
          .replace(/^\s*@import url\(.*\);\s*$/gm, '');
        const src = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
        const alt = (node.meta || heading || 'Mermaid 図')
          .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
        parent.children[index] = {
          type: 'html',
          value: `<figure class="mermaid-diagram"><img src="${src}" alt="${alt}"></figure>`,
        };
      } catch (error) {
        file.message('Mermaid の描画に失敗しました: ' + error.message, node);
      }
    });
  };
}
