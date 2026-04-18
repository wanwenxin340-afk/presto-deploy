import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStore, saveStore } from '../api/helpers';
import type { Presentation } from '../utils/types';
import { Button } from '../components/common/Button';
import { NewPresentationModal } from '../components/NewPresentationModal';
import { ErrorModal } from '../components/common/ErrorModal';
import * as S from './DashboardStyles';

export const DashboardPage: React.FC = () => {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');
  const { token } = useAuth();
  const navigate = useNavigate();

  const fetchPresentations = async () => {
    if (!token) return;
    try {
      const store = await getStore(token);
      const pres = store.store?.presentations || [];
      // Feature Set 2.1.2: Sort by creation time (reverse)
      pres.sort((a: Presentation, b: Presentation) => 
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
      setPresentations(pres);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load presentations');
    }
  };

  const handleCreate = async (name: string, description: string, thumbnail: string) => {
    const newPres: Presentation = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      description,
      thumbnail,
      slides: [{ id: 'slide-1', elements: [] }],
      createdAt: new Date().toISOString(),
    };

    const updated = [newPres, ...presentations];
    try {
      await saveStore(token!, { presentations: updated });
      setPresentations(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create presentation');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPresentations();
  }, [token]);

  return (
    <S.DashboardContainer>
      <S.Header>
        <h1>My Presentations</h1>
        <Button onClick={() => setIsModalOpen(true)}>New Presentation</Button>
      </S.Header>
      
      <NewPresentationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCreate={handleCreate} 
      />

      <S.PresentationGrid>
        {presentations.map(p => (
          <S.Card key={p.id} onClick={() => navigate(`/presentation/${p.id}/1`)}>
            <S.CardThumbnail $src={p.thumbnail} />
            <S.CardContent>
              <S.CardTitle>{p.name}</S.CardTitle>
              {p.description && (
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.description}
                </div>
              )}
              <div style={{ fontSize: '0.8rem', color: '#888' }}>
                {p.slides.length} slide{p.slides.length !== 1 ? 's' : ''}
              </div>
            </S.CardContent>
          </S.Card>
        ))}
      </S.PresentationGrid>
      <ErrorModal message={error} onClose={() => setError('')} />
    </S.DashboardContainer>
  );
};
