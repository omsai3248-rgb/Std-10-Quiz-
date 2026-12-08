import React from 'react';
import { parseRichNodes, type RichNode } from '../utils/paperMathRenderer';

interface MathFormattedTextProps {
  text: string;
  className?: string;
}

function renderRichNodesReact(nodes: RichNode[], keyPrefix: string): React.ReactNode {
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}_${idx}`;
    switch (node.type) {
      case 'text':
        return <React.Fragment key={key}>{node.value}</React.Fragment>;
      case 'sup':
        return (
          <sup key={key} className="text-[0.72em] leading-none align-super">
            {renderRichNodesReact(node.inner, `${key}_sup`)}
          </sup>
        );
      case 'sub':
        return (
          <sub key={key} className="text-[0.72em] leading-none align-sub">
            {renderRichNodesReact(node.inner, `${key}_sub`)}
          </sub>
        );
      case 'sqrt':
        return (
          <span key={key} className="inline-flex items-baseline whitespace-nowrap">
            <span className="font-serif select-none">√</span>
            <span className="border-t border-current px-0.5 leading-tight">
              {renderRichNodesReact(node.inner, `${key}_sq`)}
            </span>
          </span>
        );
      case 'frac':
        return (
          <span
            key={key}
            className="inline-flex flex-col items-center align-middle mx-0.5 leading-none text-[0.82em] whitespace-nowrap"
          >
            <span className="px-0.5 pb-[1px] border-b border-current">
              {renderRichNodesReact(node.num, `${key}_n`)}
            </span>
            <span className="px-0.5 pt-[1px]">
              {renderRichNodesReact(node.den, `${key}_d`)}
            </span>
          </span>
        );
      case 'underline':
        return (
          <span key={key} className="font-bold underline decoration-2 underline-offset-2">
            {renderRichNodesReact(node.inner, `${key}_u`)}
          </span>
        );
    }
  });
}

export const MathFormattedText: React.FC<MathFormattedTextProps> = ({ text, className }) => {
  const nodes = React.useMemo(() => parseRichNodes(text), [text]);
  return <span className={className}>{renderRichNodesReact(nodes, 'm')}</span>;
};
