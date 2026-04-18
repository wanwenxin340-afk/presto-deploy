import React from 'react';
import styled from 'styled-components';
import { Modal } from './common/Modal';
import type { Presentation, Slide } from '../utils/types';
import { Button } from './common/Button';

const HistoryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 60vh;
  overflow-y: auto;
`;

const HistoryItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const Timestamp = styled.div`
  font-size: 0.9rem;
`;

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  presentation: Presentation;
  onRestore: (_slides: Slide[]) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, presentation, onRestore }) => {
  return (
    <Modal title="Revision History" isOpen={isOpen} onClose={onClose}>
      <HistoryList>
        {!presentation.history || presentation.history.length === 0 ? (
          <p>No history available yet. History is saved every 1 minute of modifications.</p>
        ) : (
          presentation.history.map((entry, index) => (
            <HistoryItem key={index}>
              <Timestamp>{new Date(entry.timestamp).toLocaleString()}</Timestamp>
              <Button $variant="secondary" onClick={() => {
                onRestore(entry.slides);
                onClose();
              }}>Restore</Button>
            </HistoryItem>
          ))
        )}
      </HistoryList>
    </Modal>
  );
};
