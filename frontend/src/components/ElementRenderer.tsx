import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import type { SlideElement } from '../utils/types';
import Prism from 'prismjs';
import 'prismjs/themes/prism.css';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-javascript';

const ElementContainer = styled.div<{ $pos: { x: number; y: number }; $size: { width: number; height: number } }>`
  position: absolute;
  top: ${({ $pos }) => `${$pos.y}%`};
  left: ${({ $pos }) => `${$pos.x}%`};
  width: ${({ $size }) => `${$size.width}%`};
  height: ${({ $size }) => `${$size.height}%`};
  border: 1px solid #ddd;
  overflow: auto;
  background-color: transparent;
  box-sizing: border-box;
  
  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const TextElement = styled.div<{ $fontSize: number; $color: string; $fontFamily?: string }>`
  font-size: ${({ $fontSize }) => `${$fontSize}em`};
  color: ${({ $color }) => $color};
  font-family: ${({ $fontFamily }) => $fontFamily || 'inherit'};
  white-space: pre-wrap;
  word-break: break-word;
`;

const ImageElement = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

interface ElementRendererProps {
  element: SlideElement;
  onDoubleClick: () => void;
  onContextMenu: (_e: React.MouseEvent) => void;
}

export const ElementRenderer: React.FC<ElementRendererProps> = ({ element, onDoubleClick, onContextMenu }) => {
  const codeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (element.type === 'code' && codeRef.current) {
      Prism.highlightElement(codeRef.current);
    }
  }, [element.content.code, element.type]);

  const detectLanguage = (code: string) => {
    if (/def\s+\w+\(/.test(code) || /import\s+\w+/.test(code) && !/import\s+.*from/.test(code)) return 'python';
    if (/#include\s+<.*>/.test(code) || /int\s+main\(/.test(code)) return 'c';
    return 'javascript'; // default
  };

  const renderContent = () => {
    switch (element.type) {
    case 'text':
      return (
        <TextElement 
          $fontSize={element.content.fontSize} 
          $color={element.content.color}
          $fontFamily={element.content.fontFamily}
        >
          {element.content.text}
        </TextElement>
      );
    case 'image':
      return <ImageElement src={element.content.src} alt={element.content.alt} />;
    case 'video':
      return (
        <iframe
          width="100%"
          height="100%"
          src={element.content.src + (element.content.autoPlay ? '?autoplay=1&mute=1' : '')}
          title="YouTube video player"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    case 'code': {
      const lang = detectLanguage(element.content.code as string);
      return (
        <pre style={{ margin: 0, fontSize: `${element.content.fontSize}em`, width: '100%', height: '100%' }}>
          <code ref={codeRef} className={`language-${lang}`}>
            {element.content.code as string}
          </code>
        </pre>
      );
    }
    default:
      return null;
    }
  };

  return (
    <ElementContainer 
      $pos={element.position} 
      $size={element.size}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    >
      {renderContent()}
    </ElementContainer>
  );
};
