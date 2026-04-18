import React, { useState, useEffect } from 'react';
import { Modal } from './common/Modal';
import { FormField, Label, Input } from './common/Input';
import { Button } from './common/Button';
import { fileToDataUrl } from '../utils/helpers';
import styled from 'styled-components';

const OptionGroup = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const OptionButton = styled(Button)<{ $active: boolean }>`
  flex: 1;
  background-color: ${({ theme, $active }) => $active ? theme.colors.primary : theme.colors.grey};
  color: ${({ $active }) => $active ? 'white' : 'black'};
`;

interface BackgroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBackground?: string;
  currentType?: 'solid' | 'gradient' | 'image';
  onSave: (_bg: string, _type: 'solid' | 'gradient' | 'image', _isDefault: boolean) => void;
}

export const BackgroundModal: React.FC<BackgroundModalProps> = ({ isOpen, onClose, currentBackground, currentType, onSave }) => {
  const [type, setType] = useState<'solid' | 'gradient' | 'image'>(currentType || 'solid');
  const [background, setBackground] = useState(currentBackground || '#ffffff');
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setType(currentType || 'solid');
       
      setBackground(currentBackground || '#ffffff');
       
      setIsDefault(false);
    }
  }, [isOpen, currentType, currentBackground]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setBackground(await fileToDataUrl(file));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(background, type, isDefault);
    onClose();
  };

  return (
    <Modal title="Slide Background" isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <OptionGroup>
          <OptionButton type="button" $active={type === 'solid'} onClick={() => setType('solid')}>Solid</OptionButton>
          <OptionButton type="button" $active={type === 'gradient'} onClick={() => setType('gradient')}>Gradient</OptionButton>
          <OptionButton type="button" $active={type === 'image'} onClick={() => setType('image')}>Image</OptionButton>
        </OptionGroup>

        {type === 'solid' && (
          <FormField>
            <Label>Color</Label>
            <Input type="color" value={background} onChange={(e) => setBackground(e.target.value)} />
          </FormField>
        )}

        {type === 'gradient' && (
          <FormField>
            <Label>CSS Gradient (e.g. linear-gradient(to right, red, yellow))</Label>
            <Input value={background} onChange={(e) => setBackground(e.target.value)} placeholder="linear-gradient(...)" />
          </FormField>
        )}

        {type === 'image' && (
          <FormField>
            <Label>Image (File or URL)</Label>
            <Input type="file" accept="image/*" onChange={handleFileChange} />
            <div style={{ margin: '8px 0', textAlign: 'center' }}>OR</div>
            <Input placeholder="URL" value={background.startsWith('data:') ? '' : background} onChange={(e) => setBackground(e.target.value)} />
          </FormField>
        )}

        <FormField style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} style={{ width: 'auto', marginBottom: 0 }} />
          <Label style={{ marginBottom: 0 }}>Apply as default for all future slides</Label>
        </FormField>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
          <Button type="button" $variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  );
};
