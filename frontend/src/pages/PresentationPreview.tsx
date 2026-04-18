import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStore } from '../api/helpers';
import type { Presentation } from '../utils/types';
import styled from 'styled-components';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Prism from 'prismjs';
import 'prismjs/themes/prism.css';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-javascript';

const PreviewContainer = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: #eee;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
`;

const SlideContent = styled(motion.div)<{ $background?: string; $bgType?: string }>`
  width: 100%;
  height: 100%;
  background-color: ${({ $background, $bgType }) => 
    $bgType === 'solid' ? $background : 'white'};
  background-image: ${({ $background, $bgType }) => 
    $bgType === 'gradient' ? $background : ($bgType === 'image' ? `url(${$background})` : 'none')};
  background-size: cover;
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SlideWrapper = styled.div`
  width: 100%;
  max-width: 1200px;
  aspect-ratio: 16 / 9;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
`;

const ElementWrapper = styled.div<{ $pos: { x: number; y: number }; $size: { width: number; height: number } }>`
  position: absolute;
  top: ${({ $pos }) => `${$pos.y}%`};
  left: ${({ $pos }) => `${$pos.x}%`};
  width: ${({ $size }) => `${$size.width}%`};
  height: ${({ $size }) => `${$size.height}%`};
  overflow: auto;
`;

const TextContent = styled.div<{ $fontSize: number; $color: string; $fontFamily?: string }>`
  font-size: ${({ $fontSize }) => `${$fontSize}em`};
  color: ${({ $color }) => $color};
  font-family: ${({ $fontFamily }) => $fontFamily || 'inherit'};
  white-space: pre-wrap;
  word-break: break-word;
`;

const ImageContent = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

const NavOverlay = styled.div`
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
  z-index: 2100;
`;

const NavButton = styled.button`
  background: rgba(0,0,0,0.3);
  color: white;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  &:hover { background: rgba(0,0,0,0.5); }
  &:disabled { opacity: 0.3; cursor: not-allowed; }
`;

const CloseButton = styled(NavButton)`
  position: absolute;
  top: 20px;
  right: 20px;
`;

const SlideNum = styled.div`
  position: absolute;
  bottom: 20px;
  left: 20px;
  color: rgba(0,0,0,0.5);
  font-weight: bold;
`;

const CodeBlock: React.FC<{ code: string; fontSize: number }> = ({ code, fontSize }) => {
  const codeRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    if (codeRef.current) Prism.highlightElement(codeRef.current);
  }, [code]);

  const detectLanguage = (c: string) => {
    if (/def\s+\w+\(/.test(c) || /import\s+\w+/.test(c) && !/import\s+.*from/.test(c)) return 'python';
    if (/#include\s+<.*>/.test(c) || /int\s+main\(/.test(c)) return 'c';
    return 'javascript';
  };

  const lang = detectLanguage(code);

  return (
    <pre style={{ margin: 0, fontSize: `${fontSize}em`, width: '100%', height: '100%' }}>
      <code ref={codeRef} className={`language-${lang}`}>{code}</code>
    </pre>
  );
};

export const PresentationPreview: React.FC = () => {
  const { presentationId, slideId } = useParams<{ presentationId: string; slideId: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [presentation, setPresentation] = useState<Presentation | null>(null);

  const slideIndex = parseInt(slideId || '1') - 1;

  const fetchPresentation = useCallback(async () => {
    if (!token || !presentationId) return;
    try {
      const store = await getStore(token);
      const pres = (store.store?.presentations || []).find((p: Presentation) => p.id === presentationId);
      if (pres) setPresentation(pres);
    } catch (err) { console.error(err); }
  }, [token, presentationId]);

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPresentation(); 
  }, [fetchPresentation]);

  const navigateSlide = (direction: 'prev' | 'next') => {
    if (!presentation) return;
    const nextIndex = direction === 'prev' ? slideIndex : slideIndex + 2;
    navigate(`/preview/${presentationId}/${nextIndex}`);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && slideIndex > 0) navigateSlide('prev');
      if (e.key === 'ArrowRight' && presentation && slideIndex < presentation.slides.length - 1) navigateSlide('next');
      if (e.key === 'Escape') window.close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slideIndex, presentation]);

  if (!presentation) return <div>Loading...</div>;

  const currentSlide = presentation.slides[slideIndex];

  return (
    <PreviewContainer>
      <CloseButton onClick={() => window.close()}><X /></CloseButton>
      
      <AnimatePresence initial={false}>
        <SlideContent
          key={slideId}
          $background={currentSlide?.background}
          $bgType={currentSlide?.backgroundType}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <SlideWrapper>
            {currentSlide?.elements.map(el => (
              <ElementWrapper key={el.id} $pos={el.position} $size={el.size}>
                {el.type === 'text' && (
                  <TextContent 
                    $fontSize={el.content.fontSize} 
                    $color={el.content.color}
                    $fontFamily={el.content.fontFamily}
                  >
                    {el.content.text}
                  </TextContent>
                )}
                {el.type === 'image' && <ImageContent src={el.content.src} alt={el.content.alt} />}
                {el.type === 'video' && <iframe width="100%" height="100%" src={el.content.src + (el.content.autoPlay ? '?autoplay=1&mute=1' : '')} frameBorder="0" allow="autoplay; encrypted-media" allowFullScreen />}
                {el.type === 'code' && <CodeBlock code={el.content.code} fontSize={el.content.fontSize} />}
              </ElementWrapper>
            ))}
          </SlideWrapper>
        </SlideContent>
      </AnimatePresence>

      <SlideNum>{slideIndex + 1}</SlideNum>

      <NavOverlay>
        <NavButton disabled={slideIndex === 0} onClick={() => navigateSlide('prev')}><ArrowLeft /></NavButton>
        <NavButton disabled={slideIndex === presentation.slides.length - 1} onClick={() => navigateSlide('next')}><ArrowRight /></NavButton>
      </NavOverlay>
    </PreviewContainer>
  );
};
