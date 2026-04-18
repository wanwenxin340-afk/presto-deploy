import React, { useState } from 'react';
import { Modal } from './common/Modal';
import { FormField, Label, Input } from './common/Input';
import { Button } from './common/Button';
import { fileToDataUrl } from '../../utils/helpers';
import styled from 'styled-components';

const TextArea = styled.textarea`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: 1rem;
  margin-bottom: ${({ theme }) => theme.spacing.md};
  outline: none;
  resize: vertical;
  min-height: 100px;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

interface NewPresentationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string, thumbnail: string) => void;
}

export const NewPresentationModal: React.FC<NewPresentationModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), description.trim(), thumbnail);
    setName('');
    setDescription('');
    setThumbnail('');
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const dataUrl = await fileToDataUrl(file);
        setThumbnail(dataUrl);
      } catch (err) {
        alert(err);
      }
    }
  };

  return (
    <Modal title="New Presentation" isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <FormField>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Presentation Name"
            required
          />
        </FormField>
        <FormField>
          <Label htmlFor="description">Description (optional)</Label>
          <TextArea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description..."
          />
        </FormField>
        <FormField>
          <Label htmlFor="thumbnail">Thumbnail (optional)</Label>
          <Input
            id="thumbnail"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
          {thumbnail && (
            <img 
              src={thumbnail} 
              alt="Preview" 
              style={{ width: '100px', height: '50px', objectFit: 'cover', marginTop: '8px' }} 
            />
          )}
        </FormField>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <Button type="button" $variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Create</Button>
        </div>
      </form>
    </Modal>
  );
};
