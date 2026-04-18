import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStore, saveStore } from '../api/helpers';
import type { Presentation, Slide, SlideElement } from '../utils/types';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ElementModal } from '../components/ElementModal';
import { ElementRenderer } from '../components/ElementRenderer';
import { BackgroundModal } from '../components/BackgroundModal';
import { SlideControlPanel } from '../components/SlideControlPanel';
import { HistoryModal } from '../components/HistoryModal';
import { ErrorModal } from '../components/common/ErrorModal';
import { FormField, Label, Input } from '../components/common/Input';
import { fileToDataUrl } from '../utils/helpers';
import { ArrowLeft, ArrowRight, Trash2, Edit3, Plus, Home, Type, Image as ImageIcon, Video, Code, Play, History } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import * as S from './PresentationEditStyles';

export const PresentationEdit: React.FC = () => {
  const { presentationId, slideId } = useParams<{ presentationId: string; slideId: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [editName, setEditName] = useState('');
  const [editThumbnail, setEditThumbnail] = useState('');

  // Element state
  const [elementTypeToAdd, setElementTypeToAdd] = useState<'text' | 'image' | 'video' | 'code' | null>(null);
  const [editingElement, setEditingElement] = useState<SlideElement | null>(null);
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);
  const [isSlidePanelOpen, setIsSlidePanelOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const slideIndex = parseInt(slideId || '1') - 1;

  const fetchPresentation = useCallback(async () => {
    if (!token || !presentationId) return;
    try {
      const store = await getStore(token);
      const pres = (store.store?.presentations || []).find((p: Presentation) => p.id === presentationId);
      if (pres) {
        setPresentation(pres);
        setEditName(pres.name);
        setEditThumbnail(pres.thumbnail || '');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
    }
  }, [token, presentationId, navigate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPresentation();
  }, [fetchPresentation]);

  const updatePresentation = async (updatedPres: Presentation) => {
    if (!token) return;
    
    // History logic: minimum 1 minute between saves
    const now = new Date();
    const lastSave = updatedPres.lastHistorySave ? new Date(updatedPres.lastHistorySave) : null;
    const shouldSaveHistory = !lastSave || (now.getTime() - lastSave.getTime() > 60000);

    if (shouldSaveHistory) {
      const historyEntry = { timestamp: now.toISOString(), slides: JSON.parse(JSON.stringify(updatedPres.slides)) };
      updatedPres.history = [historyEntry, ...(updatedPres.history || [])].slice(0, 50); // keep last 50
      updatedPres.lastHistorySave = now.toISOString();
    }

    try {
      const store = await getStore(token);
      const updatedPresentations = (store.store?.presentations || []).map((p: Presentation) => 
        p.id === presentationId ? updatedPres : p
      );
      await saveStore(token, { ...store.store, presentations: updatedPresentations });
      setPresentation(updatedPres);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update presentation');
    }
  };

  const handleDeletePresentation = async () => {
    if (!token || !presentationId) return;
    try {
      const store = await getStore(token);
      const updatedPresentations = (store.store?.presentations || []).filter((p: Presentation) => p.id !== presentationId);
      await saveStore(token, { ...store.store, presentations: updatedPresentations });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete presentation');
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presentation) return;
    updatePresentation({ ...presentation, name: editName, thumbnail: editThumbnail });
    setIsEditModalOpen(false);
  };

  const handleAddSlide = () => {
    if (!presentation) return;
    const newSlide: Slide = { 
      id: `slide-${Date.now()}`, 
      elements: [],
      background: presentation.defaultBackground,
      backgroundType: presentation.defaultBackgroundType
    };
    const updatedSlides = [...presentation.slides, newSlide];
    updatePresentation({ ...presentation, slides: updatedSlides });
    navigate(`/presentation/${presentationId}/${updatedSlides.length}`);
  };

  const handleDeleteSlide = () => {
    if (!presentation) return;
    if (presentation.slides.length === 1) {
      setError('Cannot delete the only slide. Delete the presentation instead.');
      return;
    }
    const updatedSlides = presentation.slides.filter((_, i) => i !== slideIndex);
    updatePresentation({ ...presentation, slides: updatedSlides });
    const nextSlide = Math.max(1, slideIndex);
    navigate(`/presentation/${presentationId}/${nextSlide}`);
  };

  const navigateSlide = (direction: 'prev' | 'next') => {
    if (!presentation) return;
    const nextIndex = direction === 'prev' ? slideIndex : slideIndex + 2;
    navigate(`/presentation/${presentationId}/${nextIndex}`);
  };

  const handleAddOrUpdateElement = (elementData: Omit<SlideElement, 'id'>) => {
    if (!presentation) return;
    const updatedSlides = [...presentation.slides];
    const currentElements = updatedSlides[slideIndex].elements;

    if (editingElement) {
      updatedSlides[slideIndex].elements = currentElements.map(el => 
        el.id === editingElement.id ? { ...elementData, id: el.id } as SlideElement : el
      );
    } else {
      const newElement: SlideElement = {
        ...elementData,
        id: `el-${Date.now()}`,
      };
      updatedSlides[slideIndex].elements = [...currentElements, newElement];
    }

    updatePresentation({ ...presentation, slides: updatedSlides });
    setEditingElement(null);
    setElementTypeToAdd(null);
  };

  const handleDeleteElement = (elementId: string) => {
    if (!presentation) return;
    const updatedSlides = [...presentation.slides];
    updatedSlides[slideIndex].elements = updatedSlides[slideIndex].elements.filter(el => el.id !== elementId);
    updatePresentation({ ...presentation, slides: updatedSlides });
  };

  const handleSaveBackground = (bg: string, type: 'solid' | 'gradient' | 'image', isDefault: boolean) => {
    if (!presentation) return;
    const updatedSlides = [...presentation.slides];
    updatedSlides[slideIndex] = { ...updatedSlides[slideIndex], background: bg, backgroundType: type };
    
    const updatedPres = { ...presentation, slides: updatedSlides };
    if (isDefault) {
      updatedPres.defaultBackground = bg;
      updatedPres.defaultBackgroundType = type;
    }
    updatePresentation(updatedPres);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && slideIndex > 0) navigateSlide('prev');
      if (e.key === 'ArrowRight' && presentation && slideIndex < presentation.slides.length - 1) navigateSlide('next');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slideIndex, presentation]);

  if (!presentation) return <div>Loading...</div>;

  const currentSlide = presentation.slides[slideIndex];

  return (
    <S.EditContainer>
      <S.TopBar>
        <S.TitleSection>
          <Button $variant="secondary" onClick={() => navigate('/dashboard')}>
            <Home size={18} />
          </Button>
          <S.PresentationTitle>{presentation.name}</S.PresentationTitle>
          <Button $variant="secondary" onClick={() => setIsEditModalOpen(true)}>
            <Edit3 size={18} />
          </Button>
          <Button $variant="secondary" onClick={() => window.open(`/preview/${presentationId}/${slideId}`, '_blank')}>
            <Play size={18} /> Preview
          </Button>
        </S.TitleSection>
        <Button $variant="danger" onClick={() => setIsDeleteModalOpen(true)}>
          <Trash2 size={18} /> Delete Presentation
        </Button>
      </S.TopBar>

      <S.MainContent>
        <S.SlideWorkspace>
          <S.SlideCanvas>
            <AnimatePresence initial={false}>
              <S.SlideContent
                key={slideId}
                $background={currentSlide?.background}
                $bgType={currentSlide?.backgroundType}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                {currentSlide?.elements.map(el => (
                  <ElementRenderer 
                    key={el.id} 
                    element={el} 
                    onDoubleClick={() => setEditingElement(el)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      handleDeleteElement(el.id);
                    }}
                  />
                ))}
                <S.SlideNumber>{slideIndex + 1}</S.SlideNumber>
              </S.SlideContent>
            </AnimatePresence>
          </S.SlideCanvas>

          <S.Controls>
            <Button 
              $variant="secondary" 
              disabled={slideIndex === 0} 
              onClick={() => navigateSlide('prev')}
            >
              <ArrowLeft size={20} />
            </Button>
            <Button 
              $variant="secondary" 
              disabled={slideIndex === presentation.slides.length - 1} 
              onClick={() => navigateSlide('next')}
            >
              <ArrowRight size={20} />
            </Button>
          </S.Controls>
        </S.SlideWorkspace>

        <S.Sidebar>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px solid #ddd', paddingBottom: '16px' }}>
            <Button onClick={() => setElementTypeToAdd('text')} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              <Type size={18} /> Text
            </Button>
            <Button onClick={() => setElementTypeToAdd('image')} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              <ImageIcon size={18} /> Image
            </Button>
            <Button onClick={() => setElementTypeToAdd('video')} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              <Video size={18} /> Video
            </Button>
            <Button onClick={() => setElementTypeToAdd('code')} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              <Code size={18} /> Code
            </Button>
            <Button onClick={() => setIsBackgroundModalOpen(true)} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              🎨 Background
            </Button>
            <Button onClick={() => setIsSlidePanelOpen(true)} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              🗂️ Slides
            </Button>
            <Button onClick={() => setIsHistoryModalOpen(true)} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              <History size={18} /> History
            </Button>
          </div>
          <Button onClick={handleAddSlide} style={{ width: '100%' }}>
            <Plus size={18} /> Add Slide
          </Button>
          <Button $variant="danger" onClick={handleDeleteSlide} style={{ width: '100%' }}>
            <Trash2 size={18} /> Delete Slide
          </Button>
        </S.Sidebar>
      </S.MainContent>

      <ElementModal 
        isOpen={!!elementTypeToAdd || !!editingElement}
        type={elementTypeToAdd}
        editingElement={editingElement}
        onClose={() => {
          setElementTypeToAdd(null);
          setEditingElement(null);
        }}
        onAdd={handleAddOrUpdateElement}
      />

      <BackgroundModal 
        isOpen={isBackgroundModalOpen}
        onClose={() => setIsBackgroundModalOpen(false)}
        currentBackground={currentSlide?.background}
        currentType={currentSlide?.backgroundType}
        onSave={handleSaveBackground}
      />

      <SlideControlPanel 
        isOpen={isSlidePanelOpen}
        onClose={() => setIsSlidePanelOpen(false)}
        presentation={presentation}
        currentSlideIndex={slideIndex}
        onSelectSlide={(idx) => navigate(`/presentation/${presentationId}/${idx + 1}`)}
        onReorderSlides={(slides) => updatePresentation({ ...presentation, slides })}
      />

      <ErrorModal message={error} onClose={() => setError('')} />

      <HistoryModal 
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        presentation={presentation}
        onRestore={(slides) => updatePresentation({ ...presentation, slides })}
      />

      {/* Delete Confirmation Modal */}
      <Modal title="Are you sure?" isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)}>
        <p>This will permanently delete the presentation.</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
          <Button $variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>No</Button>
          <Button $variant="danger" onClick={handleDeletePresentation}>Yes, Delete</Button>
        </div>
      </Modal>

      {/* Edit Title/Thumbnail Modal */}
      <Modal title="Edit Presentation" isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)}>
        <form onSubmit={handleEditSubmit}>
          <FormField>
            <Label htmlFor="editName">Name</Label>
            <Input id="editName" value={editName} onChange={(e) => setEditName(e.target.value)} required />
          </FormField>
          <FormField>
            <Label htmlFor="editThumbnail">Thumbnail (File or URL)</Label>
            <Input 
              id="editThumbnail" 
              type="file" 
              accept="image/*" 
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) setEditThumbnail(await fileToDataUrl(file));
              }} 
            />
            <div style={{ margin: '8px 0', textAlign: 'center' }}>OR</div>
            <Input 
              placeholder="Enter Image URL" 
              value={editThumbnail.startsWith('data:') ? '' : editThumbnail} 
              onChange={(e) => setEditThumbnail(e.target.value)} 
            />
          </FormField>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <Button type="button" $variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </S.EditContainer>
  );
};
