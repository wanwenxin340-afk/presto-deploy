import React from 'react';
import styled from 'styled-components';
import { SlideElement } from '../utils/types';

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

const TextElement = styled.div<{ $fontSize: number; $color: string }>`
  font-size: ${({ $fontSize }) => `${$fontSize}em`};
  color: ${({ $color }) => $color};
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
  onContextMenu: (e: React.MouseEvent) => void;
}

export const ElementRenderer: React.FC<ElementRendererProps> = ({ element, onDoubleClick, onContextMenu }) => {
  const renderContent = () => {
    switch (element.type) {
      case 'text':
        return (
          <TextElement $fontSize={element.content.fontSize} $color={element.content.color}>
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
      case 'code':
        return (
          <pre style={{ margin: 0, fontSize: `${element.content.fontSize}em`, whiteSpace: 'pre-wrap' }}>
            <code>{element.content.code}</code>
          </pre>
        );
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
