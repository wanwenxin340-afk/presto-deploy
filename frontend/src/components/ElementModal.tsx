import React, { useState, useEffect } from 'react';
import { Modal } from './common/Modal';
import { FormField, Label, Input } from './common/Input';
import { Button } from './common/Button';
import { fileToDataUrl } from '../utils/helpers';
import type { SlideElement } from '../utils/types';
import styled from 'styled-components';

const TextArea = styled.textarea`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: 1rem;
  margin-bottom: ${({ theme }) => theme.spacing.md};
  outline: none;
  min-height: 80px;
`;

const Select = styled.select`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: 1rem;
  margin-bottom: ${({ theme }) => theme.spacing.md};
  outline: none;
`;

interface AddElementModalProps {
  isOpen: boolean;
  type: 'text' | 'image' | 'video' | 'code' | null;
  onClose: () => void;
  onAdd: (_element: Omit<SlideElement, 'id'>) => void;
  editingElement?: SlideElement | null;
}

export const ElementModal: React.FC<AddElementModalProps> = ({ isOpen, type, onClose, onAdd, editingElement }) => {
  const [width, setWidth] = useState(50);
  const [height, setHeight] = useState(50);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  
  // Text state
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(1);
  const [color, setColor] = useState('#000000');
  const [fontFamily, setFontFamily] = useState('Arial');
  
  // Image state
  const [src, setSrc] = useState('');
  const [alt, setAlt] = useState('');
  
  // Video state
  const [videoSrc, setVideoSrc] = useState('');
  const [autoPlay, setAutoPlay] = useState(false);
  
  // Code state
  const [code, setCode] = useState('');
  const [codeFontSize, setCodeFontSize] = useState(1);

  useEffect(() => {
    if (editingElement) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWidth(editingElement.size.width);
       
      setHeight(editingElement.size.height);
       
      setPosX(editingElement.position.x);
       
      setPosY(editingElement.position.y);
      if (editingElement.type === 'text') {
         
        setText(editingElement.content.text as string);
         
        setFontSize(editingElement.content.fontSize as number);
         
        setColor(editingElement.content.color as string);
         
        setFontFamily(editingElement.content.fontFamily as string || 'Arial');
      } else if (editingElement.type === 'image') {
         
        setSrc(editingElement.content.src as string);
         
        setAlt(editingElement.content.alt as string);
      } else if (editingElement.type === 'video') {
         
        setVideoSrc(editingElement.content.src as string);
         
        setAutoPlay(editingElement.content.autoPlay as boolean);
      } else if (editingElement.type === 'code') {
         
        setCode(editingElement.content.code as string);
         
        setCodeFontSize(editingElement.content.fontSize as number);
      }
    } else {
      // Defaults
       
      setWidth(50); setHeight(50); setPosX(0); setPosY(0);
       
      setText(''); setFontSize(1); setColor('#000000');
       
      setSrc(''); setAlt('');
       
      setVideoSrc(''); setAutoPlay(false);
       
      setCode(''); setCodeFontSize(1);
    }
  }, [editingElement, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let content = {};
    const elementType = editingElement ? editingElement.type : type;

    if (elementType === 'text') {
      content = { text, fontSize, color, fontFamily };
    } else if (elementType === 'image') {
      content = { src, alt };
    } else if (elementType === 'video') {
      content = { src: videoSrc, autoPlay };
    } else if (elementType === 'code') {
      content = { code, fontSize: codeFontSize };
    }

    onAdd({
      type: elementType!,
      size: { width, height },
      position: { x: posX, y: posY },
      content,
    });
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSrc(await fileToDataUrl(file));
  };

  return (
    <Modal title={editingElement ? `Edit ${editingElement.type}` : `Add ${type}`} isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <FormField>
            <Label>Width (%)</Label>
            <Input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))} min="1" max="100" required />
          </FormField>
          <FormField>
            <Label>Height (%)</Label>
            <Input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} min="1" max="100" required />
          </FormField>
        </div>

        {editingElement && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <FormField>
              <Label>Position X (%)</Label>
              <Input type="number" value={posX} onChange={(e) => setPosX(Number(e.target.value))} min="0" max="100" required />
            </FormField>
            <FormField>
              <Label>Position Y (%)</Label>
              <Input type="number" value={posY} onChange={(e) => setPosY(Number(e.target.value))} min="0" max="100" required />
            </FormField>
          </div>
        )}

        {(editingElement?.type === 'text' || type === 'text') && (
          <>
            <FormField>
              <Label>Text</Label>
              <TextArea value={text} onChange={(e) => setText(e.target.value)} required />
            </FormField>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <FormField>
                <Label>Font Size (em)</Label>
                <Input type="number" step="0.1" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} required />
              </FormField>
              <FormField>
                <Label>Color (Hex)</Label>
                <Input type="color" value={color} onChange={(e) => setColor(e.target.value)} required />
              </FormField>
            </div>
            <FormField>
              <Label>Font Family</Label>
              <Select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Georgia">Georgia</option>
                <option value="Verdana">Verdana</option>
              </Select>
            </FormField>
          </>
        )}

        {(editingElement?.type === 'image' || type === 'image') && (
          <>
            <FormField>
              <Label>Image (File or URL)</Label>
              <Input type="file" accept="image/*" onChange={handleFileChange} />
              <div style={{ margin: '8px 0', textAlign: 'center' }}>OR</div>
              <Input placeholder="URL" value={src.startsWith('data:') ? '' : src} onChange={(e) => setSrc(e.target.value)} />
            </FormField>
            <FormField>
              <Label>Alt Text</Label>
              <Input value={alt} onChange={(e) => setAlt(e.target.value)} required />
            </FormField>
          </>
        )}

        {(editingElement?.type === 'video' || type === 'video') && (
          <>
            <FormField>
              <Label>YouTube URL</Label>
              <Input placeholder="https://www.youtube.com/embed/..." value={videoSrc} onChange={(e) => setVideoSrc(e.target.value)} required />
            </FormField>
            <FormField style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Input type="checkbox" checked={autoPlay} onChange={(e) => setAutoPlay(e.target.checked)} style={{ width: 'auto', marginBottom: 0 }} />
              <Label style={{ marginBottom: 0 }}>Autoplay</Label>
            </FormField>
          </>
        )}

        {(editingElement?.type === 'code' || type === 'code') && (
          <>
            <FormField>
              <Label>Code</Label>
              <TextArea value={code} onChange={(e) => setCode(e.target.value)} required />
            </FormField>
            <FormField>
              <Label>Font Size (em)</Label>
              <Input type="number" step="0.1" value={codeFontSize} onChange={(e) => setCodeFontSize(Number(e.target.value))} required />
            </FormField>
          </>
        )}

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
          <Button type="button" $variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{editingElement ? 'Save' : 'Add'}</Button>
        </div>
      </form>
    </Modal>
  );
};
