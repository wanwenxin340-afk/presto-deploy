import React from 'react';
import styled from 'styled-components';
import { Modal } from './common/Modal';
import type { Presentation, Slide } from '../utils/types';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
  max-height: 60vh;
  overflow-y: auto;
  padding: 8px;
`;

const SlideMiniature = styled.div<{ $active: boolean; $background?: string; $bgType?: string }>`
  aspect-ratio: 16 / 9;
  border: 2px solid ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.border};
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  background-color: ${({ $background, $bgType }) => 
    $bgType === 'solid' ? $background : 'white'};
  background-image: ${({ $background, $bgType }) => 
    $bgType === 'gradient' ? $background : ($bgType === 'image' ? `url(${$background})` : 'none')};
  background-size: cover;
  overflow: hidden;
  transform: scale(1);
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.05);
  }
`;

const SlideLabel = styled.div`
  font-size: 0.75rem;
  text-align: center;
  margin-top: 4px;
`;

// Simple element renderer for miniature (no interactions)
const MiniElement = styled.div<{ $pos: { x: number; y: number }; $size: { width: number; height: number } }>`
  position: absolute;
  top: ${({ $pos }) => `${$pos.y}%`};
  left: ${({ $pos }) => `${$pos.x}%`};
  width: ${({ $size }) => `${$size.width}%`};
  height: ${({ $size }) => `${$size.height}%`};
  background-color: rgba(0,0,0,0.1); // Placeholder for content
  font-size: 2px;
  overflow: hidden;
`;

interface SlideControlPanelProps {
  isOpen: boolean;
  onClose: () => void;
  presentation: Presentation;
  currentSlideIndex: number;
  onSelectSlide: (_index: number) => void;
  onReorderSlides: (_slides: Slide[]) => void;
}

export const SlideControlPanel: React.FC<SlideControlPanelProps> = ({ 
  isOpen, onClose, presentation, currentSlideIndex, onSelectSlide, onReorderSlides
}) => {
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const items = Array.from(presentation.slides);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    onReorderSlides(items);
  };

  return (
    <Modal title="Slides" isOpen={isOpen} onClose={onClose}>
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="slides-grid" direction="horizontal">
          {(provided) => (
            <Grid {...provided.droppableProps} ref={provided.innerRef}>
              {presentation.slides.map((slide, index) => (
                <Draggable key={slide.id} draggableId={slide.id} index={index}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                    >
                      <SlideMiniature 
                        $active={index === currentSlideIndex}
                        $background={slide.background}
                        $bgType={slide.backgroundType}
                        onClick={() => {
                          onSelectSlide(index);
                          onClose();
                        }}
                      >
                        {slide.elements.map(el => (
                          <MiniElement key={el.id} $pos={el.position} $size={el.size} />
                        ))}
                      </SlideMiniature>
                      <SlideLabel>Slide {index + 1}</SlideLabel>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </Grid>
          )}
        </Droppable>
      </DragDropContext>
    </Modal>
  );
};
